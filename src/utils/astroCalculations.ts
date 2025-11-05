import { BirthData, PlanetPosition, ChartData } from '../types';

export const calculateNatalChart = (birthData: BirthData): ChartData => {
  const baseLongitude = (birthData.date.getTime() % 360);
  
  const planets: PlanetPosition[] = [
    { name: 'Солнце', longitude: (baseLongitude + 0) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 0) % 360), house: calculateHouse((baseLongitude + 0) % 360) },
    { name: 'Луна', longitude: (baseLongitude + 40) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 40) % 360), house: calculateHouse((baseLongitude + 40) % 360) },
    { name: 'Меркурий', longitude: (baseLongitude + 80) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 80) % 360), house: calculateHouse((baseLongitude + 80) % 360) },
    { name: 'Венера', longitude: (baseLongitude + 120) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 120) % 360), house: calculateHouse((baseLongitude + 120) % 360) },
    { name: 'Марс', longitude: (baseLongitude + 160) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 160) % 360), house: calculateHouse((baseLongitude + 160) % 360) },
    { name: 'Юпитер', longitude: (baseLongitude + 200) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 200) % 360), house: calculateHouse((baseLongitude + 200) % 360) },
    { name: 'Сатурн', longitude: (baseLongitude + 240) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 240) % 360), house: calculateHouse((baseLongitude + 240) % 360) },
    { name: 'Уран', longitude: (baseLongitude + 280) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 280) % 360), house: calculateHouse((baseLongitude + 280) % 360) },
    { name: 'Нептун', longitude: (baseLongitude + 320) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 320) % 360), house: calculateHouse((baseLongitude + 320) % 360) },
    { name: 'Плутон', longitude: (baseLongitude + 350) % 360, latitude: 0, sign: getZodiacSign((baseLongitude + 350) % 360), house: calculateHouse((baseLongitude + 350) % 360) },
  ];

  const houses = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  const aspects = calculateAspects(planets);

  return { planets, houses, aspects };
};

export const getZodiacSign = (longitude: number): string => {
  const signs = [
    'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
    'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
  ];
  const signIndex = Math.floor(longitude / 30);
  return signs[signIndex];
};

const calculateHouse = (longitude: number): number => {
  return Math.floor(longitude / 30) + 1;
};

const calculateAspects = (planets: PlanetPosition[]): string[] => {
  const aspects: string[] = [];
  
  // Простые аспекты на основе углов между планетами
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const angle = Math.abs(planets[i].longitude - planets[j].longitude);
      const minAngle = Math.min(angle, 360 - angle);
      
      if (minAngle < 8) {
        aspects.push(`🗿 ${planets[i].name} соединение ${planets[j].name}`);
      } else if (Math.abs(minAngle - 60) < 5) {
        aspects.push(`⚡ ${planets[i].name} секстиль ${planets[j].name}`);
      } else if (Math.abs(minAngle - 90) < 5) {
        aspects.push(`⬛ ${planets[i].name} квадрат ${planets[j].name}`);
      } else if (Math.abs(minAngle - 120) < 5) {
        aspects.push(`🔺 ${planets[i].name} трин ${planets[j].name}`);
      } else if (Math.abs(minAngle - 180) < 5) {
        aspects.push(`⚖️ ${planets[i].name} оппозиция ${planets[j].name}`);
      }
    }
  }
  
  return aspects;
};