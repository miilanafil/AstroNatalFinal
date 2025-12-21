export interface BirthData {
  date: Date;
  time: string;
  latitude: number;
  longitude: number;
  city: string;
}

export interface PlanetPosition {
  name: string;
  longitude: number;
  latitude: number;
  sign: string;
  house: number;
}

export interface ChartData {
  planets: PlanetPosition[];
  houses: number[];
  aspects: string[];
}

export interface SavedChart {
  id: string;
  userId: string;
  chartName: string;
  birthData: BirthData;
  chartData: ChartData;
  createdAt: Date;
  updatedAt: Date;
  isFavorite: boolean;
  tags: string[];
}

// Добавьте в конец файла:
export interface AccurateChartData extends ChartData {
  ascendant?: number;
  midheaven?: number;
  lunarNodes?: {
    north: PlanetPosition;
    south: PlanetPosition;
  };
  asteroids?: PlanetPosition[];
  accuracy: 'high' | 'medium' | 'low';
}