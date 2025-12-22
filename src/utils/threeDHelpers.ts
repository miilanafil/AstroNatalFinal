import { Dimensions } from 'react-native';
import { PlanetPosition } from '../types';
import colors from '../config/colors';

const { width } = Dimensions.get('window');
const CHART_SIZE = width - 60;

export const calculate3DPositions = (
  planets: PlanetPosition[],
  houses: number[]
) => {
  const positions = planets.map((planet, index) => {
    // Преобразуем долготу в радианы
    const angle = (planet.longitude - 90) * Math.PI / 180;
    
    // Разные радиусы для эффекта глубины
    const baseRadius = CHART_SIZE / 2 - 70;
    const distance = baseRadius * (0.7 + (index % 3) * 0.1);
    
    return {
      planet,
      screenPosition: {
        x: distance * Math.cos(angle) + CHART_SIZE / 2,
        y: distance * Math.sin(angle) + CHART_SIZE / 2,
        depth: (index % 3) * 0.3, // 0, 0.3, 0.6
      },
      size: getPlanetSize(planet.name),
      color: getPlanetColor(planet.name),
    };
  });
  
  return positions;
};

export const getPlanetColor = (planetName: string): string => {
  const colorsMap: { [key: string]: string } = {
    'Солнце': '#FFD700',
    'Луна': '#C0C0C0',
    'Меркурий': '#A9A9A9',
    'Венера': '#FFC0CB',
    'Марс': '#FF4500',
    'Юпитер': '#FFA500',
    'Сатурн': '#8B4513',
    'Уран': '#40E0D0',
    'Нептун': '#4169E1',
    'Плутон': '#800080',
  };
  return colorsMap[planetName] || colors.primary;
};

export const getPlanetSize = (planetName: string): number => {
  const sizes: { [key: string]: number } = {
    'Солнце': 14,
    'Луна': 12,
    'Меркурий': 8,
    'Венера': 10,
    'Марс': 9,
    'Юпитер': 16,
    'Сатурн': 15,
    'Уран': 11,
    'Нептун': 11,
    'Плутон': 7,
  };
  return sizes[planetName] || 10;
};

export const getZodiacSignColor = (sign: string): string => {
  const colorsMap: { [key: string]: string } = {
    'Овен': colors.aries,
    'Телец': colors.taurus,
    'Близнецы': colors.gemini,
    'Рак': colors.cancer,
    'Лев': colors.leo,
    'Дева': colors.virgo,
    'Весы': colors.libra,
    'Скорпион': colors.scorpio,
    'Стрелец': colors.sagittarius,
    'Козерог': colors.capricorn,
    'Водолей': colors.aquarius,
    'Рыбы': colors.pisces,
  };
  return colorsMap[sign] || '#6c5ce7';
};