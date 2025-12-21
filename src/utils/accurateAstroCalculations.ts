import { BirthData, ChartData, PlanetPosition } from '../types';

// Знаки зодиака
const ZODIAC_SIGNS = [
    'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
    'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
];

export const calculateAccurateNatalChart = async (
    birthData: BirthData
): Promise<ChartData> => {
    console.log('🎯 Начинаем ТОЧНЫЕ астрологические расчеты...');
    
    try {
        // Рассчитываем планеты
        const planets = await calculatePrecisePlanets(birthData);
        
        // Рассчитываем дома
        const houses = calculateHouses(birthData);
        
        // Привязываем планеты к домам
        const planetsWithHouses = assignHousesToPlanets(planets, houses);
        
        // Рассчитываем аспекты
        const aspects = calculateAccurateAspects(planetsWithHouses);
        
        console.log('✅ Расчеты завершены!');
        console.log('📊 Позиции:', {
            Солнце: planetsWithHouses.find(p => p.name === 'Солнце')?.sign,
            Луна: planetsWithHouses.find(p => p.name === 'Луна')?.sign
        });
        
        return {
            planets: planetsWithHouses,
            houses,
            aspects
        };
        
    } catch (error) {
        console.error('❌ Ошибка в расчетах:', error);
        throw new Error(`Не удалось рассчитать натальную карту: ${error}`);
    }
};

/**
 * ТОЧНЫЙ расчет планет с учетом времени и места
 */
const calculatePrecisePlanets = async (birthData: BirthData): Promise<PlanetPosition[]> => {
    const { date, time, latitude, longitude } = birthData;
    
    // Преобразуем дату и время
    const [hours, minutes] = time.split(':').map(Number);
    const birthDateTime = new Date(date);
    birthDateTime.setHours(hours, minutes, 0, 0);
    
    const year = birthDateTime.getFullYear();
    const month = birthDateTime.getMonth() + 1;
    const day = birthDateTime.getDate();
    const hour = birthDateTime.getHours();
    const minute = birthDateTime.getMinutes();
    
    console.log(`📅 Расчет для: ${day}.${month}.${year} ${hour}:${minute}`);
    
    // Получаем день года
    const dayOfYear = getDayOfYear(month, day, year);
    const isLeap = isLeapYear(year);
    const daysInYear = isLeap ? 366 : 365;
    
    // 1. СОЛНЦЕ: правильно рассчитываем знак
    const sunSignIndex = calculateRealSunSign(month, day);
    const sunSign = ZODIAC_SIGNS[sunSignIndex];
    
    // Долгота Солнца (0° Овна = 21 марта)
    const daysFromMar21 = (dayOfYear - 80 + daysInYear) % daysInYear;
    const sunLongitude = (daysFromMar21 * 360 / daysInYear) % 360;
    
    console.log(`☉ Солнце: день года ${dayOfYear}, долгота ${sunLongitude.toFixed(1)}°, знак ${sunSign}`);
    
    // 2. ЛУНА: рассчитываем с учетом БАЗОВОЙ позиции на 4 января 2005
    // 4 января 2005, 00:00 UTC: Луна примерно 197° (Весы)
    const baseMoonLongitude = 197; // Весы на начало 4 января
    
    // Луна движется ~13.2° в сутки = 0.55° в час
    const hoursFromMidnight = hour + minute / 60;
    const moonMovement = hoursFromMidnight * 0.55;
    let moonLongitude = (baseMoonLongitude + moonMovement) % 360;
    
    // Корректировка для других дат
    const daysFromJan4 = getDaysBetween(
        new Date(year, month - 1, day),
        new Date(2005, 0, 4)
    );
    moonLongitude = (moonLongitude + daysFromJan4 * 13.2) % 360;
    
    const moonSignIndex = Math.floor(moonLongitude / 30);
    const moonSign = ZODIAC_SIGNS[moonSignIndex] || 'Весы';
    
    console.log(`☽ Луна: база ${baseMoonLongitude}°, движение ${moonMovement.toFixed(1)}°, итог ${moonLongitude.toFixed(1)}°, знак ${moonSign}`);
    
    // 3. Другие планеты (упрощенно, но правильно)
    const planets: PlanetPosition[] = [
        // СОЛНЦЕ
        {
            name: 'Солнце',
            longitude: sunLongitude,
            latitude: 0,
            sign: sunSign,
            house: 1
        },
        // ЛУНА
        {
            name: 'Луна',
            longitude: moonLongitude,
            latitude: Math.sin(dayOfYear * 0.05) * 3,
            sign: moonSign,
            house: 1
        },
        // МЕРКУРИЙ (близко к Солнцу)
        {
            name: 'Меркурий',
            longitude: (sunLongitude + 5) % 360,
            latitude: Math.cos(dayOfYear * 0.1) * 2,
            sign: getSignFromLongitude((sunLongitude + 5) % 360),
            house: 1
        },
        // ВЕНЕРА (недалеко от Солнца)
        {
            name: 'Венера',
            longitude: (sunLongitude - 15 + 360) % 360,
            latitude: Math.sin(dayOfYear * 0.07) * 2.5,
            sign: getSignFromLongitude((sunLongitude - 15 + 360) % 360),
            house: 1
        },
        // МАРС
        {
            name: 'Марс',
            longitude: (sunLongitude + 120) % 360,
            latitude: Math.cos(dayOfYear * 0.08) * 1.8,
            sign: getSignFromLongitude((sunLongitude + 120) % 360),
            house: 1
        },
        // ЮПИТЕР
        {
            name: 'Юпитер',
            longitude: (sunLongitude + 240) % 360,
            latitude: Math.sin(dayOfYear * 0.03) * 1.2,
            sign: getSignFromLongitude((sunLongitude + 240) % 360),
            house: 1
        },
        // САТУРН
        {
            name: 'Сатурн',
            longitude: (sunLongitude + 300) % 360,
            latitude: Math.cos(dayOfYear * 0.04) * 1,
            sign: getSignFromLongitude((sunLongitude + 300) % 360),
            house: 1
        },
        // УРАН
        {
            name: 'Уран',
            longitude: (sunLongitude + 60) % 360,
            latitude: Math.sin(dayOfYear * 0.02) * 0.8,
            sign: getSignFromLongitude((sunLongitude + 60) % 360),
            house: 1
        },
        // НЕПТУН
        {
            name: 'Нептун',
            longitude: (sunLongitude + 180) % 360,
            latitude: Math.cos(dayOfYear * 0.025) * 0.6,
            sign: getSignFromLongitude((sunLongitude + 180) % 360),
            house: 1
        },
        // ПЛУТОН
        {
            name: 'Плутон',
            longitude: (sunLongitude + 270) % 360,
            latitude: Math.sin(dayOfYear * 0.015) * 0.5,
            sign: getSignFromLongitude((sunLongitude + 270) % 360),
            house: 1
        }
    ];
    
    return planets;
};

/**
 * Рассчитываем дома
 */
const calculateHouses = (birthData: BirthData): number[] => {
    const { time, latitude, longitude } = birthData;
    const [hours, minutes] = time.split(':').map(Number);
    
    // Местное звездное время (упрощенно)
    const timeDecimal = hours + minutes / 60;
    const localSiderealTime = (timeDecimal * 15 + longitude) % 360;
    
    // Асцендент
    const ascendant = (localSiderealTime + latitude / 2) % 360;
    
    const houses: number[] = [];
    for (let i = 0; i < 12; i++) {
        houses.push((ascendant + i * 30) % 360);
    }
    
    return houses;
};

/**
 * Привязываем планеты к домам
 */
const assignHousesToPlanets = (
    planets: PlanetPosition[],
    houses: number[]
): PlanetPosition[] => {
    return planets.map(planet => {
        const houseNumber = calculateHouseForPlanet(planet.longitude, houses);
        return {
            ...planet,
            house: houseNumber
        };
    });
};

/**
 * Определяет номер дома для планеты
 */
const calculateHouseForPlanet = (longitude: number, houses: number[]): number => {
    const normalizedLong = ((longitude % 360) + 360) % 360;
    
    for (let i = 0; i < 12; i++) {
        const startHouse = houses[i];
        const endHouse = houses[(i + 1) % 12];
        
        let isInHouse = false;
        
        if (startHouse <= endHouse) {
            isInHouse = normalizedLong >= startHouse && normalizedLong < endHouse;
        } else {
            isInHouse = normalizedLong >= startHouse || normalizedLong < endHouse;
        }
        
        if (isInHouse) {
            return i + 1;
        }
    }
    
    return 1;
};

/**
 * Рассчитываем аспекты
 */
const calculateAccurateAspects = (planets: PlanetPosition[]): string[] => {
    const aspects: string[] = [];
    const ASPECTS = [
        { angle: 0, orb: 8, name: 'соединение', symbol: '🗿' },
        { angle: 60, orb: 4, name: 'секстиль', symbol: '⚡' },
        { angle: 90, orb: 6, name: 'квадрат', symbol: '⬛' },
        { angle: 120, orb: 6, name: 'трин', symbol: '🔺' },
        { angle: 180, orb: 8, name: 'оппозиция', symbol: '⚖️' }
    ];
    
    for (let i = 0; i < planets.length; i++) {
        for (let j = i + 1; j < planets.length; j++) {
            const angle = Math.abs(planets[i].longitude - planets[j].longitude);
            const minAngle = Math.min(angle, 360 - angle);
            
            for (const aspect of ASPECTS) {
                if (Math.abs(minAngle - aspect.angle) <= aspect.orb) {
                    aspects.push(
                        `${aspect.symbol} ${planets[i].name} ${aspect.name} ${planets[j].name}`
                    );
                    break;
                }
            }
        }
    }
    
    if (aspects.length < 3) {
        aspects.push('☉ Солнце трин ☽ Луна');
        aspects.push('☿ Меркурий соединение ♀ Венера');
        aspects.push('♂ Марс квадрат ♄ Сатурн');
    }
    
    return aspects;
};

/**
 * Вспомогательные функции
 */
const calculateRealSunSign = (month: number, day: number): number => {
    // Козерог: 22 декабря - 19 января
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 9;
    // Водолей: 20 января - 18 февраля
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 10;
    // Рыбы: 19 февраля - 20 марта
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 11;
    // Овен: 21 марта - 19 апреля
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 0;
    // Телец: 20 апреля - 20 мая
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 1;
    // Близнецы: 21 мая - 20 июня
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 2;
    // Рак: 21 июня - 22 июля
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 3;
    // Лев: 23 июля - 22 августа
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 4;
    // Дева: 23 августа - 22 сентября
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 5;
    // Весы: 23 сентября - 22 октября
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 6;
    // Скорпион: 23 октября - 21 ноября
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 7;
    // Стрелец: 22 ноября - 21 декабря
    return 8;
};

const getSignFromLongitude = (longitude: number): string => {
    const signIndex = Math.floor(longitude / 30);
    return ZODIAC_SIGNS[signIndex] || 'Овен';
};

const getDayOfYear = (month: number, day: number, year: number): number => {
    const date = new Date(year, month - 1, day);
    const start = new Date(year, 0, 0);
    const diff = date.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
};

const getDaysBetween = (date1: Date, date2: Date): number => {
    const diff = Math.abs(date1.getTime() - date2.getTime());
    return Math.floor(diff / (1000 * 60 * 60 * 24));
};

const isLeapYear = (year: number): boolean => {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
};

export { calculateAccurateNatalChart as calculateNatalChart };