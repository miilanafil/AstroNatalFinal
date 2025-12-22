import React, { useState, useRef } from 'react';
import {
  View,
  PanResponder,
  Animated,
  Dimensions,
  StyleSheet,
} from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { ChartData } from '../../types';
import { calculate3DPositions, getPlanetColor, getZodiacSignColor } from '../../utils/threeDHelpers';
import colors from '../../config/colors';

const { width } = Dimensions.get('window');
const CHART_SIZE = width - 60;
const CENTER = CHART_SIZE / 2;
const RADIUS = CHART_SIZE / 2 - 40;

interface Pseudo3DChartProps {
  chartData: ChartData;
  interactive?: boolean;
}

const Pseudo3DChart: React.FC<Pseudo3DChartProps> = ({ 
  chartData, 
  interactive = true 
}) => {
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);
  
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Панорамирование для вращения
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => interactive,
    onMoveShouldSetPanResponder: () => interactive,
    onPanResponderMove: (_, gestureState) => {
      const newRotation = rotation + gestureState.dx / 2;
      rotationAnim.setValue(newRotation);
      setRotation(newRotation);
    },
    onPanResponderRelease: () => {
      // Плавная остановка
      Animated.spring(rotationAnim, {
        toValue: rotation,
        friction: 5,
        useNativeDriver: false,
      }).start();
    },
  });

  // Расчет 3D позиций
  const planetPositions = calculate3DPositions(chartData.planets, chartData.houses);

  const zodiacSigns = [
    { sign: 'Овен', start: 0, color: colors.aries },
    { sign: 'Телец', start: 30, color: colors.taurus },
    { sign: 'Близнецы', start: 60, color: colors.gemini },
    { sign: 'Рак', start: 90, color: colors.cancer },
    { sign: 'Лев', start: 120, color: colors.leo },
    { sign: 'Дева', start: 150, color: colors.virgo },
    { sign: 'Весы', start: 180, color: colors.libra },
    { sign: 'Скорпион', start: 210, color: colors.scorpio },
    { sign: 'Стрелец', start: 230, color: colors.sagittarius },
    { sign: 'Козерог', start: 240, color: colors.capricorn },
    { sign: 'Водолей', start: 270, color: colors.aquarius },
    { sign: 'Рыбы', start: 300, color: colors.pisces },
  ];

  const renderZodiacRing = () => {
    return zodiacSigns.map((sign) => {
      const adjustedAngle = sign.start + rotation;
      
      return (
        <G key={sign.sign}>
          {/* Сектор знака */}
          <Path
            d={`
              M ${CENTER},${CENTER}
              L ${CENTER + RADIUS * Math.cos((adjustedAngle - 15) * Math.PI / 180)},
                 ${CENTER + RADIUS * Math.sin((adjustedAngle - 15) * Math.PI / 180)}
              A ${RADIUS},${RADIUS} 0 0,1 
                ${CENTER + RADIUS * Math.cos((adjustedAngle + 15) * Math.PI / 180)},
                ${CENTER + RADIUS * Math.sin((adjustedAngle + 15) * Math.PI / 180)}
              Z
            `}
            fill={sign.color}
            fillOpacity={0.2}
            stroke={sign.color}
            strokeWidth={1}
          />
          
          {/* Название знака */}
          <SvgText
            x={CENTER + (RADIUS - 25) * Math.cos(adjustedAngle * Math.PI / 180)}
            y={CENTER + (RADIUS - 25) * Math.sin(adjustedAngle * Math.PI / 180)}
            fill="white"
            fontSize="10"
            textAnchor="middle"
            alignmentBaseline="middle"
            rotation={adjustedAngle + 90}
          >
            {sign.sign}
          </SvgText>
        </G>
      );
    });
  };

  const renderPlanets = () => {
    return planetPositions.map((planetData) => {
      const { planet, screenPosition, size, color } = planetData;
      
      // Эффект глубины через тень
      const shadowOffset = 2 + planetData.screenPosition.depth * 2;
      
      return (
        <G 
          key={planet.name}
          onPress={() => setSelectedPlanet(planet.name)}
        >
          {/* Тень для 3D эффекта */}
          <Circle
            cx={screenPosition.x + shadowOffset}
            cy={screenPosition.y + shadowOffset}
            r={size}
            fill="rgba(0,0,0,0.3)"
          />
          
          {/* Планета */}
          <Circle
            cx={screenPosition.x}
            cy={screenPosition.y}
            r={size}
            fill={color}
            onPress={() => setSelectedPlanet(planet.name)}
          />
          
          {/* Блик */}
          <Circle
            cx={screenPosition.x - size * 0.3}
            cy={screenPosition.y - size * 0.3}
            r={size * 0.4}
            fill="rgba(255,255,255,0.3)"
          />
          
          {/* Метка */}
          <SvgText
            x={screenPosition.x}
            y={screenPosition.y - size - 8}
            fill="white"
            fontSize="10"
            textAnchor="middle"
            fontWeight="bold"
            onPress={() => setSelectedPlanet(planet.name)}
          >
            {planet.name}
          </SvgText>
          
          {/* Линия к центру */}
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={screenPosition.x}
            y2={screenPosition.y}
            stroke={color}
            strokeWidth="1"
            strokeOpacity="0.3"
            strokeDasharray={planet.name === 'Сатурн' ? "5,3" : "0"}
          />
        </G>
      );
    });
  };

  const renderHouses = () => {
    return chartData.houses.map((house, index) => {
      const adjustedAngle = house + rotation;
      const houseRadius = RADIUS - 20;
      
      return (
        <G key={`house-${index}`}>
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={CENTER + houseRadius * Math.cos(adjustedAngle * Math.PI / 180)}
            y2={CENTER + houseRadius * Math.sin(adjustedAngle * Math.PI / 180)}
            stroke="#666"
            strokeWidth="1"
            strokeOpacity="0.5"
            strokeDasharray="3,3"
          />
        </G>
      );
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.chartWrapper,
          {
            transform: [
              { rotate: rotationAnim.interpolate({
                inputRange: [-360, 360],
                outputRange: ['-360deg', '360deg']
              })},
              { scale: scaleAnim }
            ]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <Svg width={CHART_SIZE} height={CHART_SIZE}>
          {/* Фон */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="rgba(20, 20, 40, 0.9)"
            stroke="#3A3A6A"
            strokeWidth="2"
          />
          
          {/* Зодиакальное кольцо */}
          {renderZodiacRing()}
          
          {/* Дома */}
          {renderHouses()}
          
          {/* Планеты */}
          {renderPlanets()}
          
          {/* Центр */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={4}
            fill="#FFD700"
          />
        </Svg>
      </Animated.View>

      {/* Элементы управления */}
      <View style={styles.controls}>
        <View style={styles.zoomControls}>
          <View 
            style={styles.zoomButton}
            onTouchStart={() => {
              Animated.spring(scaleAnim, {
                toValue: Math.min(2, scale * 1.1),
                useNativeDriver: false,
              }).start();
              setScale(Math.min(2, scale * 1.1));
            }}
          >
            <SvgText fill="white" fontSize="20" textAnchor="middle">+</SvgText>
          </View>
          <View 
            style={styles.zoomButton}
            onTouchStart={() => {
              Animated.spring(scaleAnim, {
                toValue: Math.max(0.5, scale * 0.9),
                useNativeDriver: false,
              }).start();
              setScale(Math.max(0.5, scale * 0.9));
            }}
          >
            <SvgText fill="white" fontSize="20" textAnchor="middle">-</SvgText>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    position: 'absolute',
    bottom: 30,
    right: 20,
  },
  zoomControls: {
    flexDirection: 'column',
    backgroundColor: 'rgba(40, 40, 60, 0.8)',
    borderRadius: 20,
    padding: 5,
  },
  zoomButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Pseudo3DChart;