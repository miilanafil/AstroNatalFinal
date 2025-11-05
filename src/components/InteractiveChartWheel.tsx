import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TouchableWithoutFeedback 
} from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { ChartData, PlanetPosition } from '../types';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');
const CHART_SIZE = Math.min(width - 40, 400);
const CENTER = CHART_SIZE / 2;
const RADIUS = CHART_SIZE / 2 - 50;

interface Props {
  chartData: ChartData;
}

const InteractiveChartWheel: React.FC<Props> = ({ chartData }) => {
  const { isDark } = useTheme();
  const [rotation, setRotation] = useState(0);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetPosition | null>(null);

  const zodiacSigns = [
    '♈', '♉', '♊', '♋', '♌', '♍',
    '♎', '♏', '♐', '♑', '♒', '♓'
  ];

  const zodiacNames = [
    'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
    'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
  ];

  const planetSymbols: { [key: string]: string } = {
    'Солнце': '☉', 'Луна': '☽', 'Меркурий': '☿', 'Венера': '♀', 
    'Марс': '♂', 'Юпитер': '♃', 'Сатурн': '♄', 'Уран': '♅', 
    'Нептун': '♆', 'Плутон': '♇'
  };

  const elements: { [key: string]: string } = {
    'Овен': '#FF6B6B', 'Телец': '#4ECDC4', 'Близнецы': '#45B7D1',
    'Рак': '#96CEB4', 'Лев': '#FFEAA7', 'Дева': '#DDA0DD',
    'Весы': '#98D8C8', 'Скорпион': '#F7DC6F', 'Стрелец': '#BB8FCE',
    'Козерог': '#85C1E9', 'Водолей': '#F8C471', 'Рыбы': '#82E0AA'
  };

  const themeColors = {
    background: isDark ? '#1a1a1a' : '#ffffff',
    text: isDark ? '#ffffff' : '#2d3436',
    secondaryText: isDark ? '#b2bec3' : '#636e72',
    card: isDark ? '#2d2d2d' : '#f8f9fa',
    border: isDark ? '#404040' : '#dfe6e9',
  };

  const renderZodiacWheel = () => {
    return zodiacSigns.map((symbol, index) => {
      const angle = (index * 30 - 15 + rotation) * Math.PI / 180;
      const x = CENTER + (RADIUS - 25) * Math.sin(angle);
      const y = CENTER - (RADIUS - 25) * Math.cos(angle);

      const nameAngle = (index * 30 + rotation) * Math.PI / 180;
      const nameX = CENTER + (RADIUS - 45) * Math.sin(nameAngle);
      const nameY = CENTER - (RADIUS - 45) * Math.cos(nameAngle);

      return (
        <G key={symbol}>
          {/* Сектор знака */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke={elements[zodiacNames[index]]}
            strokeWidth={20}
            strokeDasharray={`${30} ${330}`}
            strokeDashoffset={-index * 30}
            rotation={-90 + index * 30 + rotation}
            origin={`${CENTER}, ${CENTER}`}
            opacity={0.4}
          />
          {/* Символ знака */}
          <SvgText
            x={x}
            y={y}
            fill={themeColors.text}
            fontSize="14"
            textAnchor="middle"
            alignmentBaseline="middle"
            fontWeight="bold"
          >
            {symbol}
          </SvgText>
          {/* Название знака */}
          <SvgText
            x={nameX}
            y={nameY}
            fill={themeColors.secondaryText}
            fontSize="8"
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            {zodiacNames[index]}
          </SvgText>
        </G>
      );
    });
  };

  const renderPlanets = () => {
    return chartData.planets.map((planet: PlanetPosition, index: number) => {
      const angle = (planet.longitude - 15 + rotation) * Math.PI / 180;
      const distance = RADIUS - 60 - (index % 4) * 12;
      const x = CENTER + distance * Math.sin(angle);
      const y = CENTER - distance * Math.cos(angle);

      const isSelected = selectedPlanet?.name === planet.name;
      const planetColor = elements[planet.sign] || '#6c5ce7';

      return (
        <G key={planet.name}>
          {/* Линия к планете */}
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={x}
            y2={y}
            stroke={planetColor}
            strokeWidth={isSelected ? 2 : 1}
            opacity={isSelected ? 0.8 : 0.4}
          />
          {/* Планета */}
          <Circle
            cx={x}
            cy={y}
            r={isSelected ? 12 : 10}
            fill={planetColor}
          />
          {/* Символ планеты */}
          <SvgText
            x={x}
            y={y}
            fill="#fff"
            fontSize="8"
            textAnchor="middle"
            alignmentBaseline="middle"
            fontWeight="bold"
          >
            {planetSymbols[planet.name] || '☆'}
          </SvgText>
          {/* Название планеты при выборе */}
          {isSelected && (
            <SvgText
              x={x}
              y={y - 20}
              fill={planetColor}
              fontSize="10"
              textAnchor="middle"
              fontWeight="bold"
            >
              {planet.name}
            </SvgText>
          )}
        </G>
      );
    });
  };

  const renderHouses = () => {
    return chartData.houses.map((house: number, index: number) => {
      const angle = (house - 15 + rotation) * Math.PI / 180;
      const x = CENTER + (RADIUS - 15) * Math.sin(angle);
      const y = CENTER - (RADIUS - 15) * Math.cos(angle);

      return (
        <G key={`house-${index}`}>
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={x}
            y2={y}
            stroke={themeColors.secondaryText}
            strokeWidth={1}
            strokeDasharray="4,2"
            opacity={0.6}
          />
          <SvgText
            x={CENTER + (RADIUS - 40) * Math.sin(angle)}
            y={CENTER - (RADIUS - 40) * Math.cos(angle)}
            fill={themeColors.secondaryText}
            fontSize="9"
            textAnchor="middle"
            alignmentBaseline="middle"
            opacity={0.8}
          >
            {index + 1}
          </SvgText>
        </G>
      );
    });
  };

  const renderAspects = () => {
    const aspects: React.ReactElement[] = [];
    
    chartData.planets.forEach((planet1, i) => {
      chartData.planets.forEach((planet2, j) => {
        if (i >= j) return;
        
        const angle1 = (planet1.longitude + rotation) * Math.PI / 180;
        const angle2 = (planet2.longitude + rotation) * Math.PI / 180;
        
        const distance1 = RADIUS - 60 - (i % 4) * 12;
        const distance2 = RADIUS - 60 - (j % 4) * 12;
        
        const x1 = CENTER + distance1 * Math.sin(angle1);
        const y1 = CENTER - distance1 * Math.cos(angle1);
        const x2 = CENTER + distance2 * Math.sin(angle2);
        const y2 = CENTER - distance2 * Math.cos(angle2);

        const diff = Math.abs(planet1.longitude - planet2.longitude);
        const aspectAngle = Math.min(diff, 360 - diff);

        if (aspectAngle < 10) {
          aspects.push(
            <Line
              key={`aspect-${i}-${j}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#FFD700"
              strokeWidth={1.5}
              opacity={0.6}
              strokeDasharray="0"
            />
          );
        }
      });
    });

    return aspects;
  };

  const handleRotate = (event: any) => {
    const { locationX, locationY } = event.nativeEvent;
    const deltaX = locationX - CENTER;
    const deltaY = locationY - CENTER;
    const newRotation = Math.atan2(deltaY, deltaX) * 180 / Math.PI + 90;
    setRotation(newRotation);
  };

  const handlePlanetPress = (planet: PlanetPosition) => {
    setSelectedPlanet(selectedPlanet?.name === planet.name ? null : planet);
  };

  return (
    <View style={styles.container}>
      <TouchableWithoutFeedback onPress={handleRotate}>
        <View>
          <Svg width={CHART_SIZE} height={CHART_SIZE}>
            {/* Фон */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS + 10}
              fill={themeColors.card}
              stroke={themeColors.border}
              strokeWidth={2}
            />
            
            {/* Внешний круг */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke={themeColors.border}
              strokeWidth={2}
            />
            
            {/* Знаки зодиака */}
            {renderZodiacWheel()}
            
            {/* Аспекты */}
            {renderAspects()}
            
            {/* Дома */}
            {renderHouses()}
            
            {/* Планеты */}
            {renderPlanets()}
            
            {/* Центральная точка */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={4}
              fill={themeColors.text}
            />

            {/* Перекрестие */}
            <Line
              x1={CENTER}
              y1={20}
              x2={CENTER}
              y2={CHART_SIZE - 20}
              stroke={themeColors.border}
              strokeWidth={1}
              opacity={0.3}
            />
            <Line
              x1={20}
              y1={CENTER}
              x2={CHART_SIZE - 20}
              y2={CENTER}
              stroke={themeColors.border}
              strokeWidth={1}
              opacity={0.3}
            />
          </Svg>
        </View>
      </TouchableWithoutFeedback>

      {/* Информация о выбранной планете */}
      {selectedPlanet && (
        <View style={[styles.planetInfo, { backgroundColor: themeColors.card }]}>
          <Text style={[styles.planetName, { color: themeColors.text }]}>
            {selectedPlanet.name}
          </Text>
          <Text style={[styles.planetDetails, { color: themeColors.secondaryText }]}>
            в {selectedPlanet.sign} • Дом {selectedPlanet.house}
          </Text>
        </View>
      )}

      {/* Подсказка */}
      <Text style={[styles.hint, { color: themeColors.secondaryText }]}>
        🌀 Коснитесь диаграммы чтобы повернуть
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  planetInfo: {
    position: 'absolute',
    top: 10,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  planetName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  planetDetails: {
    fontSize: 12,
  },
  hint: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 20,
  },
});

export default InteractiveChartWheel;