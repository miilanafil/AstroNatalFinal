// Настройка Swiss Ephemeris для React Native

// Объявляем интерфейсы
interface SwissEphResult {
  longitude: number;
  latitude: number;
  distance: number;
  longitudeSpeed: number;
  latitudeSpeed: number;
  distanceSpeed: number;
  rflag: number;
  error?: string;
}

interface HouseResult {
  houses: number[];
  ascendant: number;
  midheaven: number;
  error?: string;
}

// Объявляем глобальные переменные
declare global {
  var swe_calc_ut: (julianDay: number, planetCode: number) => SwissEphResult;
  var swe_houses: (julianDay: number, latitude: number, longitude: number, houseSystem: string) => HouseResult;
  var swe_set_ephe_path: (path: string) => void;
}

// Проверяем доступность Swiss Ephemeris
export const isSwissEphAvailable = (): boolean => {
  return typeof globalThis.swe_calc_ut === 'function' &&
         typeof globalThis.swe_houses === 'function';
};

// Инициализация Swiss Ephemeris
export const setupSwissEph = async (): Promise<boolean> => {
  try {
    if (isSwissEphAvailable()) {
      console.log('✅ Swiss Ephemeris уже инициализирован');
      return true;
    }
    
    console.log('⚠️ Swiss Ephemeris не найден, создаем fallback функции');
    
    createFallbackFunctions();
    
    return false;
  } catch (error) {
    console.error('❌ Ошибка настройки Swiss Ephemeris:', error);
    createFallbackFunctions();
    return false;
  }
};

// Создаем fallback функции
export const createFallbackFunctions = () => {
  if (!globalThis.swe_calc_ut) {
    globalThis.swe_calc_ut = (julianDay: number, planetCode: number): SwissEphResult => {
      console.log(`📊 Fallback расчет для планеты ${planetCode}`);
      
      const timeFactor = (julianDay - 2451545.0) / 36525;
      
      const orbitalPeriods = [0, 0.0748, 0.2409, 0.6152, 1.8809, 11.862, 29.457, 84.017, 164.79, 248.09];
      const period = orbitalPeriods[planetCode] || 1;
      
      let longitude = 0;
      if (period > 0) {
        longitude = (360 * timeFactor / period) % 360;
      } else {
        longitude = (timeFactor * 360) % 360;
      }
      
      const variation = Math.sin(planetCode * 1.2 + timeFactor * Math.PI * 2) * 30;
      longitude = (longitude + variation) % 360;
      
      const latitude = Math.cos(planetCode * 0.8 + timeFactor * 1.5) * 
                       (planetCode < 5 ? 6 : 2);
      
      return {
        longitude,
        latitude,
        distance: 1.0,
        longitudeSpeed: 0.0,
        latitudeSpeed: 0.0,
        distanceSpeed: 0.0,
        rflag: 0
      };
    };
  }
  
  if (!globalThis.swe_houses) {
    globalThis.swe_houses = (
      julianDay: number, 
      lat: number, 
      lon: number, 
      hsys: string
    ): HouseResult => {
      console.log('🏠 Fallback расчет домов');
      
      const T = (julianDay - 2451545.0) / 36525;
      const theta0 = 280.46061837 + 360.98564736629 * (julianDay - 2451545.0);
      const localSiderealTime = ((theta0 + lon) % 360 + 360) % 360;
      
      const ascendant = (localSiderealTime + lat / 2) % 360;
      
      const houses: number[] = [];
      for (let i = 0; i < 12; i++) {
        houses.push((ascendant + i * 30) % 360);
      }
      
      const midheaven = (ascendant + 90) % 360;
      
      return {
        houses,
        ascendant,
        midheaven
      };
    };
  }
  
  if (!globalThis.swe_set_ephe_path) {
    globalThis.swe_set_ephe_path = (path: string): void => {
      console.log(`📁 Установлен путь к эфемеридам: ${path || 'по умолчанию'}`);
    };
  }
  
  globalThis.swe_set_ephe_path('');
};

// Экспортируем функции
export default {
  setupSwissEph,
  createFallbackFunctions,
  isSwissEphAvailable
};