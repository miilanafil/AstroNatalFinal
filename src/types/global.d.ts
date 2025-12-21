// Глобальные объявления типов для проекта

// Типы для Swiss Ephemeris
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

// Объявляем глобальные переменные для Swiss Ephemeris
declare global {
  var swe_calc_ut: (julianDay: number, planetCode: number) => SwissEphResult;
  var swe_houses: (julianDay: number, latitude: number, longitude: number, houseSystem: string) => HouseResult;
  var swe_set_ephe_path: (path: string) => void;
}

// Экспорт нужен для TypeScript
export {};