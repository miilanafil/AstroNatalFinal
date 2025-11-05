import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { ChartData, PlanetPosition } from '../types';

const { width } = Dimensions.get('window');
const CHART_SIZE = width - 80;
const CENTER = CHART_SIZE / 2;
const RADIUS = CHART_SIZE / 2 - 30;

interface Props {
  chartData: ChartData;
}

const NatalChartWheel: React.FC<Props> = ({ chartData }) => {
  const zodiacSigns = [
    'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
    'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
  ];

  const elements: { [key: string]: string } = {
    'Овен': '#FF6B6B', 'Телец': '#4ECDC4', 'Близнецы': '#45B7D1',
    'Рак': '#96CEB4', 'Лев': '#FFEAA7', 'Дева': '#DDA0DD',
    'Весы': '#98D8C8', 'Скорпион': '#F7DC6F', 'Стрелец': '#BB8FCE',
    'Козерог': '#85C1E9', 'Водолей': '#F8C471', 'Рыбы': '#82E0AA'
  };

  const renderZodiacWheel = () => {
    return zodiacSigns.map((sign, index) => {
      const angle = (index * 30 - 15) * Math.PI / 180;
      const x = CENTER + (RADIUS - 20) * Math.sin(angle);
      const y = CENTER - (RADIUS - 20) * Math.cos(angle);

      return (
        <G key={sign}>
          {/* Сектор знака */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke={elements[sign]}
            strokeWidth={25}
            strokeDasharray={`${30} ${330}`}
            strokeDashoffset={-index * 30}
            rotation={-90 + index * 30}
            origin={`${CENTER}, ${CENTER}`}
            opacity={0.3}
          />
          {/* Название знака */}
          <SvgText
            x={x}
            y={y}
            fill="#333"
            fontSize="10"
            textAnchor="middle"
            alignmentBaseline="middle"
            fontWeight="bold"
          >
            {sign}
          </SvgText>
        </G>
      );
    });
  };

  const renderPlanets = () => {
    return chartData.planets.map((planet: PlanetPosition, index: number) => {
      const angle = (planet.longitude - 15) * Math.PI / 180;
      const distance = RADIUS - 50 - (index % 3) * 15;
      const x = CENTER + distance * Math.sin(angle);
      const y = CENTER - distance * Math.cos(angle);

      return (
        <G key={planet.name}>
          {/* Линия к планете */}
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={x}
            y2={y}
            stroke="#6c5ce7"
            strokeWidth={1}
            opacity={0.5}
          />
          {/* Планета */}
          <Circle
            cx={x}
            cy={y}
            r={8}
            fill="#6c5ce7"
          />
          {/* Название планеты */}
          <SvgText
            x={x}
            y={y - 12}
            fill="#6c5ce7"
            fontSize="8"
            textAnchor="middle"
            fontWeight="bold"
          >
            {planet.name.substring(0, 3)}
          </SvgText>
        </G>
      );
    });
  };

  const renderHouses = () => {
    return chartData.houses.map((house: number, index: number) => {
      const angle = (house - 15) * Math.PI / 180;
      const x = CENTER + (RADIUS - 10) * Math.sin(angle);
      const y = CENTER - (RADIUS - 10) * Math.cos(angle);

      return (
        <G key={`house-${index}`}>
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={x}
            y2={y}
            stroke="#b2bec3"
            strokeWidth={1}
            strokeDasharray="3,3"
          />
          <SvgText
            x={CENTER + (RADIUS - 35) * Math.sin(angle)}
            y={CENTER - (RADIUS - 35) * Math.cos(angle)}
            fill="#636e72"
            fontSize="8"
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            {index + 1}
          </SvgText>
        </G>
      );
    });
  };

  return (
    <View style={styles.container}>
      <Svg width={CHART_SIZE} height={CHART_SIZE}>
        {/* Внешний круг */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="#dfe6e9"
          strokeWidth={2}
        />
        
        {/* Знаки зодиака */}
        {renderZodiacWheel()}
        
        {/* Дома */}
        {renderHouses()}
        
        {/* Планеты */}
        {renderPlanets()}
        
        {/* Центральная точка */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={3}
          fill="#2d3436"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
});

export default NatalChartWheel;