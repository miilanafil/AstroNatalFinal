import { PlanetPosition } from './index';

export interface ThreeDPlanetData {
  planet: PlanetPosition;
  screenPosition: {
    x: number;
    y: number;
    depth: number; // Для эффекта глубины (0-1)
  };
  size: number;
  color: string;
  isRetrograde?: boolean;
}

export interface ThreeDChartProps {
  chartData: any; // Ваш ChartData
  width?: number;
  height?: number;
  interactive?: boolean;
  onPlanetPress?: (planet: PlanetPosition) => void;
}