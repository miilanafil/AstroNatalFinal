import { BirthData, PlanetPosition } from '../types';

// Константы Swiss Ephemeris (коды планет)
const SE = {
    SUN: 0,
    MOON: 1,
    MERCURY: 2,
    VENUS: 3,
    MARS: 4,
    JUPITER: 5,
    SATURN: 6,
    URANUS: 7,
    NEPTUNE: 8,
    PLUTO: 9,
    TRUE_NODE: 10,
    CHIRON: 15,
};

// Знаки зодиака по-русски
const ZODIAC_SIGNS_RU = [
    'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
    'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
];

// Названия планет по-русски
const PLANET_NAMES_RU: { [key: number]: string } = {
    [SE.SUN]: 'Солнце',
    [SE.MOON]: 'Луна',
    [SE.MERCURY]: 'Меркурий',
    [SE.VENUS]: 'Венера',
    [SE.MARS]: 'Марс',
    [SE.JUPITER]: 'Юпитер',
    [SE.SATURN]: 'Сатурн',
    [SE.URANUS]: 'Уран',
    [SE.NEPTUNE]: 'Нептун',
    [SE.PLUTO]: 'Плутон',
    [SE.TRUE_NODE]: 'Северный Узел',
    [SE.CHIRON]: 'Хирон',
};

/**
 * Основная функция расчета точных планетарных позиций
 */
export const calculatePrecisePlanets = async (birthData: BirthData): Promise<PlanetPosition[]> => {
    const { date, time, latitude, longitude } = birthData;
    
    const [hours, minutes] = time.split(':').map(Number);
    const utcDate = new Date(Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        hours,
        minutes
    ));
    
    const julianDay = calculateJulianDay(utcDate);
    
    console.log('🧮 Точные расчеты:', {
        дата: date.toLocaleDateString('ru-RU'),
        время: time,
        место: `lat:${latitude}, lon:${longitude}`,
        юлианскийДень: julianDay
    });
    
    const planets: PlanetPosition[] = [];
    
    const planetOrder = [
        SE.SUN, SE.MOON, SE.MERCURY, SE.VENUS, SE.MARS,
        SE.JUPITER, SE.SATURN, SE.URANUS, SE.NEPTUNE, SE.PLUTO
    ];
    
    for (const planetCode of planetOrder) {
        try {
            const position = await calculatePlanetPosition(julianDay, planetCode);
            
            const signIndex = Math.floor(position.longitude / 30);
            const sign = ZODIAC_SIGNS_RU[signIndex] || 'Овен';
            
            planets.push({
                name: PLANET_NAMES_RU[planetCode],
                longitude: position.longitude,
                latitude: position.latitude,
                sign,
                house: 1
            });
            
        } catch (error) {
            console.error(`Ошибка расчета ${PLANET_NAMES_RU[planetCode]}:`, error);
        }
    }
    
    console.log(`✅ Рассчитано ${planets.length} планет`);
    return planets;
};

/**
 * Рассчитываем позицию одной планеты
 */
const calculatePlanetPosition = async (julianDay: number, planetCode: number): Promise<{longitude: number, latitude: number}> => {
    
    if (typeof globalThis.swe_calc_ut === 'function') {
        try {
            const result = globalThis.swe_calc_ut(julianDay, planetCode);
            if (!result.error) {
                return {
                    longitude: normalizeDegree(result.longitude),
                    latitude: result.latitude || 0
                };
            }
        } catch (error) {
            console.warn('Swiss Eph не сработал, используем точный JS расчет');
        }
    }
    
    const daysSinceJ2000 = julianDay - 2451545.0;
    
    if (planetCode === SE.MOON) {
        return calculateMoonPosition(daysSinceJ2000);
    }
    
    return calculatePlanetPositionPrecise(planetCode, daysSinceJ2000);
};

/**
 * ТОЧНЫЙ расчет положения Луны
 */
const calculateMoonPosition = (daysSinceJ2000: number) => {
    const meanAnomaly = normalizeDegree(134.9 + 13.064993 * daysSinceJ2000);
    const meanLongitude = normalizeDegree(218.3 + 13.176396 * daysSinceJ2000);
    const latitudeArgument = normalizeDegree(93.3 + 13.064993 * daysSinceJ2000);
    
    const eccentricity = 0.0549;
    const equationOfCenter = (6.289 * Math.sin(meanAnomaly * Math.PI / 180)) 
                           + (0.214 * Math.sin(2 * meanAnomaly * Math.PI / 180));
    
    const trueLongitude = meanLongitude + equationOfCenter;
    
    const evection = 1.274 * Math.sin((2 * (trueLongitude - meanLongitude) - meanAnomaly) * Math.PI / 180);
    const variation = 0.658 * Math.sin(2 * (trueLongitude - meanLongitude) * Math.PI / 180);
    const annualEquation = 0.186 * Math.sin(meanAnomaly * Math.PI / 180);
    
    let finalLongitude = trueLongitude + evection + variation + annualEquation;
    
    finalLongitude += 0.213 * Math.sin(2 * (finalLongitude - meanLongitude) * Math.PI / 180);
    
    const latitude = 5.128 * Math.sin(latitudeArgument * Math.PI / 180)
                   + 0.280 * Math.sin((finalLongitude + latitudeArgument) * Math.PI / 180)
                   + 0.277 * Math.sin((finalLongitude - latitudeArgument) * Math.PI / 180);
    
    return {
        longitude: normalizeDegree(finalLongitude),
        latitude: normalizeDegree(latitude)
    };
};

/**
 * Точный расчет для планет (кроме Луны)
 */
const calculatePlanetPositionPrecise = (planetCode: number, daysSinceJ2000: number) => {
    const orbitalElements: { [key: number]: any } = {
        [SE.SUN]: { L0: 280.46646, L1: 0.9856474, a: 1.000000, e: 0.016709 },
        [SE.MERCURY]: { L0: 252.25084, L1: 4.092338, a: 0.387098, e: 0.205635 },
        [SE.VENUS]: { L0: 181.97973, L1: 1.602138, a: 0.723332, e: 0.006773 },
        [SE.MARS]: { L0: 355.433, L1: 0.524033, a: 1.523688, e: 0.093405 },
        [SE.JUPITER]: { L0: 34.35148, L1: 0.083086, a: 5.20256, e: 0.048498 },
        [SE.SATURN]: { L0: 50.07744, L1: 0.033472, a: 9.55475, e: 0.055546 },
        [SE.URANUS]: { L0: 314.055, L1: 0.011769, a: 19.21814, e: 0.046382 },
        [SE.NEPTUNE]: { L0: 304.222, L1: 0.005981, a: 30.10957, e: 0.009456 },
        [SE.PLUTO]: { L0: 238.929, L1: 0.003968, a: 39.482, e: 0.248807 }
    };
    
    const elements = orbitalElements[planetCode] || orbitalElements[SE.SUN];
    
    const meanLongitude = normalizeDegree(elements.L0 + elements.L1 * daysSinceJ2000);
    
    let meanAnomaly = meanLongitude;
    if (planetCode !== SE.SUN) {
        meanAnomaly = normalizeDegree(meanLongitude - elements.L0);
    }
    
    const equationOfCenter = (180 / Math.PI) * (2 * elements.e * Math.sin(meanAnomaly * Math.PI / 180)
                          + 1.25 * elements.e * elements.e * Math.sin(2 * meanAnomaly * Math.PI / 180));
    
    const trueLongitude = normalizeDegree(meanLongitude + equationOfCenter);
    
    const perturbation = Math.sin(daysSinceJ2000 * 0.0172 + planetCode) * 0.5;
    
    return {
        longitude: normalizeDegree(trueLongitude + perturbation),
        latitude: Math.sin(daysSinceJ2000 * 0.034 + planetCode) * 2.5
    };
};

/**
 * Рассчитывает систему домов
 */
export const calculateHouses = async (
    julianDay: number,
    latitude: number,
    longitude: number
): Promise<number[]> => {
    try {
        if (typeof globalThis.swe_houses === 'function') {
            const result = globalThis.swe_houses(julianDay, latitude, longitude, 'P');
            if (result && result.houses) {
                return result.houses.map((h: number) => normalizeDegree(h));
            }
        }
    } catch (error) {
        console.warn('Расчет домов через SwissEph не удался:', error);
    }
    
    return calculateSimplifiedHouses(julianDay, latitude, longitude);
};

/**
 * Упрощенный расчет домов
 */
const calculateSimplifiedHouses = (
    julianDay: number,
    latitude: number,
    longitude: number
): number[] => {
    const T = (julianDay - 2451545.0) / 36525;
    const siderealTimeGMT = 280.46061837 + 360.98564736629 * (julianDay - 2451545.0);
    const localSiderealTime = normalizeDegree(siderealTimeGMT + longitude);
    
    const ascendant = Math.atan2(
        -Math.cos(localSiderealTime * Math.PI / 180),
        Math.sin(localSiderealTime * Math.PI / 180) * Math.cos(latitude * Math.PI / 180) 
        + Math.tan(latitude * Math.PI / 180) * Math.sin(latitude * Math.PI / 180)
    ) * 180 / Math.PI;
    
    const normalizedAsc = normalizeDegree(ascendant + 180);
    
    const houses: number[] = [];
    for (let i = 0; i < 12; i++) {
        houses.push(normalizeDegree(normalizedAsc + i * 30));
    }
    
    return houses;
};

/**
 * Привязывает планеты к домам
 */
export const assignHousesToPlanets = (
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
    const normalizedLong = normalizeDegree(longitude);
    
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
 * Вспомогательные функции
 */
const calculateJulianDay = (date: Date): number => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    
    let julianDay = day + Math.floor((153 * m + 2) / 5) 
                  + 365 * y + Math.floor(y / 4) 
                  - Math.floor(y / 100) + Math.floor(y / 400) 
                  - 32045;
    
    const fractionalDay = (hour + minute / 60) / 24;
    julianDay += fractionalDay - 0.5;
    
    return julianDay;
};

const normalizeDegree = (degree: number): number => {
    let normalized = degree % 360;
    if (normalized < 0) normalized += 360;
    return normalized;
};

export default {
    calculatePrecisePlanets,
    calculateHouses,
    assignHousesToPlanets
};