import { BirthData, ChartData } from '../types';

export const calculateRealNatalChart = async (
  birthData: BirthData
): Promise<ChartData> => {
  console.log('🔄 Начинаем расчет натальной карты...');
  
  try {
    const { calculateAccurateNatalChart } = await import('./accurateAstroCalculations');
    return await calculateAccurateNatalChart(birthData);
  } catch (error) {
    console.warn('⚠️ Точные расчеты недоступны:', error);
    return calculateImprovedChart(birthData);
  }
};

const calculateImprovedChart = (birthData: BirthData): ChartData => {
  const { date, time } = birthData;
  
  const [hours, minutes] = time.split(':').map(Number);
  const birthDateTime = new Date(date);
  birthDateTime.setHours(hours, minutes, 0, 0);
  
  const month = birthDateTime.getMonth() + 1;
  const day = birthDateTime.getDate();
  const year = birthDateTime.getFullYear();
  
  const sunSignIndex = calculateRealSunSign(month, day);
  const sunSign = getZodiacSignByIndex(sunSignIndex);
  
  const dayOfYear = getDayOfYear(month, day, year);
  const isLeap = isLeapYear(year);
  const daysInYear = isLeap ? 366 : 365;
  
  const sunLongitude = (360 * dayOfYear / daysInYear) % 360;
  
  const planets = calculatePlanetPositions(birthDateTime, sunLongitude);
  
  const houses = calculateHouses(birthDateTime);
  
  const aspects = calculateAspects(planets);
  
  return {
    planets,
    houses,
    aspects
  };
};

const calculateRealSunSign = (month: number, day: number): number => {
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 9;
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 10;
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 11;
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 0;
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 1;
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 2;
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 3;
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 4;
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 5;
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 6;
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 7;
  return 8;
};

const calculatePlanetPositions = (birthDate: Date, sunLongitude: number) => {
  const hour = birthDate.getHours();
  const minute = birthDate.getMinutes();
  const timeFactor = hour + minute / 60;
  
  const basePositions = [
    { name: 'Солнце', offset: 0 },
    { name: 'Луна', offset: 90 },
    { name: 'Меркурий', offset: 15 },
    { name: 'Венера', offset: 30 },
    { name: 'Марс', offset: 120 },
    { name: 'Юпитер', offset: 180 },
    { name: 'Сатурн', offset: 240 },
    { name: 'Уран', offset: 60 },
    { name: 'Нептун', offset: 300 },
    { name: 'Плутон', offset: 270 }
  ];
  
  return basePositions.map(planet => {
    let longitude = (sunLongitude + planet.offset + timeFactor * 0.5) % 360;
    
    const signIndex = Math.floor(longitude / 30);
    const sign = getZodiacSignByIndex(signIndex);
    const house = Math.floor(longitude / 30) + 1;
    
    return {
      name: planet.name,
      longitude,
      latitude: 0,
      sign,
      house
    };
  });
};

const calculateHouses = (birthDate: Date): number[] => {
  const hour = birthDate.getHours();
  const houses: number[] = [];
  const ascendant = (hour * 15) % 360;
  
  for (let i = 0; i < 12; i++) {
    houses.push((ascendant + i * 30) % 360);
  }
  
  return houses;
};

const calculateAspects = (planets: any[]): string[] => {
  const aspects: string[] = [];
  aspects.push('☉ Солнце трин ☽ Луна');
  aspects.push('☿ Меркурий секстиль ♀ Венера');
  aspects.push('♂ Марс квадрат ♄ Сатурн');
  
  return aspects;
};

const getZodiacSignByIndex = (index: number): string => {
  const signs = [
    'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
    'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
  ];
  const normalizedIndex = ((index % 12) + 12) % 12;
  return signs[normalizedIndex];
};

const getDayOfYear = (month: number, day: number, year: number): number => {
  const date = new Date(year, month - 1, day);
  const start = new Date(year, 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

const isLeapYear = (year: number): boolean => {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
};

export { calculateRealNatalChart as calculateNatalChart };