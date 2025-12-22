import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  PanResponder,
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText, RadialGradient, Stop, Defs } from 'react-native-svg';
import { ChartData, PlanetPosition } from '../../types';
import colors from '../../config/colors';

const { width, height } = Dimensions.get('window');
// Увеличиваем размер для 3D перспективы
const CHART_SIZE = Math.min(width, height) - 60;
const CENTER = CHART_SIZE / 2;

interface Advanced3DChartProps {
  chartData: ChartData;
  interactive?: boolean;
}

const Advanced3DChart: React.FC<Advanced3DChartProps> = ({ 
  chartData, 
  interactive = true 
}) => {
  const [rotationX, setRotationX] = useState(15);
  const [rotationY, setRotationY] = useState(0);
  const [scale, setScale] = useState(0.8); // Начальный масштаб меньше
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetPosition | null>(null);
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
  
  const rotationYAnim = useRef(new Animated.Value(0)).current;
  const rotationXAnim = useRef(new Animated.Value(15)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  // Измеряем размеры контейнера
  const onLayout = (event: any) => {
    const { width, height } = event.nativeEvent.layout;
    setContainerDimensions({ width, height });
  };

  // Функция для преобразования 2D координат в 3D с перспективой
  const projectTo3D = (angle: number, radius: number, depth: number = 0) => {
    // Ограничиваем углы для предотвращения выхода за границы
    const limitedAngle = angle % 360;
    
    // Преобразуем сферические координаты в декартовы
    const theta = (limitedAngle - 90) * Math.PI / 180;
    const phi = (rotationX - 90) * Math.PI / 180;
    
    // 3D координаты с ограничениями
    const limitedRadius = Math.min(radius, 200); // Ограничиваем радиус
    const x = limitedRadius * Math.cos(theta);
    const z = limitedRadius * Math.sin(theta) * Math.cos(phi) + depth * Math.sin(phi);
    const y = limitedRadius * Math.sin(theta) * Math.sin(phi) + depth * Math.cos(phi);
    
    // Проекция на 2D экран с перспективой
    const perspective = 600; // Уменьшаем расстояние до камеры
    const factor = perspective / (perspective + z);
    
    // Ограничиваем координаты центром карты
    const screenX = CENTER + x * factor * scale;
    const screenY = CENTER + y * factor * scale;
    
    // Проверяем, чтобы координаты не выходили за пределы
    const boundedX = Math.max(20, Math.min(CHART_SIZE - 20, screenX));
    const boundedY = Math.max(20, Math.min(CHART_SIZE - 20, screenY));
    
    return {
      screenX: boundedX,
      screenY: boundedY,
      depth: z,
      isOutOfBounds: screenX !== boundedX || screenY !== boundedY
    };
  };

  // Панорамирование для вращения с границами
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => interactive,
    onMoveShouldSetPanResponder: () => interactive,
    onPanResponderMove: (_, gestureState) => {
      const newRotationY = rotationY + gestureState.dx / 3;
      const newRotationX = Math.max(-15, Math.min(45, rotationX + gestureState.dy / 10));
      
      rotationYAnim.setValue(newRotationY);
      rotationXAnim.setValue(newRotationX);
      setRotationY(newRotationY);
      setRotationX(newRotationX);
    },
    onPanResponderRelease: () => {
      Animated.spring(rotationYAnim, {
        toValue: rotationY,
        friction: 7,
        useNativeDriver: false,
      }).start();
      Animated.spring(rotationXAnim, {
        toValue: rotationX,
        friction: 7,
        useNativeDriver: false,
      }).start();
    },
  });

  // Цвета планет
  const planetColors: { [key: string]: string } = {
    'Солнце': '#FFD700',
    'Луна': '#E0E0E0',
    'Меркурий': '#A9A9A9',
    'Венера': '#FF69B4',
    'Марс': '#FF4500',
    'Юпитер': '#FFA500',
    'Сатурн': '#DEB887',
    'Уран': '#40E0D0',
    'Нептун': '#4169E1',
    'Плутон': '#8A2BE2',
  };

  // Размеры планет (уменьшаем для лучшего отображения)
  const planetSizes: { [key: string]: number } = {
    'Солнце': 12,
    'Луна': 8,
    'Меркурий': 5,
    'Венера': 7,
    'Марс': 6,
    'Юпитер': 14,
    'Сатурн': 13,
    'Уран': 8,
    'Нептун': 8,
    'Плутон': 4,
  };

  // Орбиты планет (уменьшаем радиусы)
  const planetOrbits: { [key: string]: number } = {
    'Солнце': 40,
    'Луна': 60,
    'Меркурий': 80,
    'Венера': 100,
    'Марс': 120,
    'Юпитер': 140,
    'Сатурн': 160,
    'Уран': 180,
    'Нептун': 200,
    'Плутон': 220,
  };

  // Рендер зодиакального кольца с ограничениями
  const renderZodiacRing = () => {
    const zodiacSigns = [
      { sign: 'Овен', color: colors.aries, symbol: '♈' },
      { sign: 'Телец', color: colors.taurus, symbol: '♉' },
      { sign: 'Близнецы', color: colors.gemini, symbol: '♊' },
      { sign: 'Рак', color: colors.cancer, symbol: '♋' },
      { sign: 'Лев', color: colors.leo, symbol: '♌' },
      { sign: 'Дева', color: colors.virgo, symbol: '♍' },
      { sign: 'Весы', color: colors.libra, symbol: '♎' },
      { sign: 'Скорпион', color: colors.scorpio, symbol: '♏' },
      { sign: 'Стрелец', color: colors.sagittarius, symbol: '♐' },
      { sign: 'Козерог', color: colors.capricorn, symbol: '♑' },
      { sign: 'Водолей', color: colors.aquarius, symbol: '♒' },
      { sign: 'Рыбы', color: colors.pisces, symbol: '♓' },
    ];

    return zodiacSigns.map((sign, index) => {
      const startAngle = index * 30 + rotationY;
      const midAngle = startAngle + 15;
      
      // Внешний и внутренний края кольца
      const outerRadius = 180; // Уменьшаем радиус
      const innerRadius = 130;
      
      const outerPos = projectTo3D(midAngle, outerRadius, 0);
      const innerPos = projectTo3D(midAngle, innerRadius, 10);
      
      // Пропускаем рендер, если элемент выходит за границы
      if (outerPos.isOutOfBounds && innerPos.isOutOfBounds) {
        return null;
      }

      return (
        <G key={sign.sign}>
          {/* Сектор знака только если помещается */}
          {!outerPos.isOutOfBounds && !innerPos.isOutOfBounds && (
            <Path
              d={`
                M ${projectTo3D(startAngle, innerRadius, 10).screenX},${projectTo3D(startAngle, innerRadius, 10).screenY}
                L ${projectTo3D(startAngle, outerRadius, 0).screenX},${projectTo3D(startAngle, outerRadius, 0).screenY}
                A ${outerRadius} ${outerRadius} 0 0 1 ${projectTo3D(startAngle + 30, outerRadius, 0).screenX},${projectTo3D(startAngle + 30, outerRadius, 0).screenY}
                L ${projectTo3D(startAngle + 30, innerRadius, 10).screenX},${projectTo3D(startAngle + 30, innerRadius, 10).screenY}
                A ${innerRadius} ${innerRadius} 0 0 0 ${projectTo3D(startAngle, innerRadius, 10).screenX},${projectTo3D(startAngle, innerRadius, 10).screenY}
              `}
              fill={sign.color}
              fillOpacity={0.15}
              stroke={sign.color}
              strokeWidth={1}
              strokeOpacity={0.3}
            />
          )}
          
          {/* Символ знака */}
          {!outerPos.isOutOfBounds && (
            <SvgText
              x={outerPos.screenX}
              y={outerPos.screenY}
              fill="white"
              fontSize="16"
              textAnchor="middle"
              alignmentBaseline="middle"
              fontWeight="bold"
              opacity={0.9 - Math.abs(outerPos.depth) / 1000}
            >
              {sign.symbol}
            </SvgText>
          )}
          
          {/* Название знака (только если помещается) */}
          {!innerPos.isOutOfBounds && outerPos.depth > -100 && (
            <SvgText
              x={innerPos.screenX}
              y={innerPos.screenY}
              fill="#AAA"
              fontSize="9"
              textAnchor="middle"
              alignmentBaseline="middle"
              opacity={0.7 - Math.abs(innerPos.depth) / 1000}
            >
              {sign.sign.substring(0, 3)}
            </SvgText>
          )}
        </G>
      );
    }).filter(Boolean);
  };

  // Рендер орбит планет
  const renderOrbits = () => {
    const uniqueOrbits = Array.from(new Set(Object.values(planetOrbits)));
    
    return uniqueOrbits.map((orbitRadius, index) => {
      // Пропускаем слишком большие орбиты
      if (orbitRadius > 180) return null;
      
      const points = [];
      let hasValidPoints = false;
      
      for (let i = 0; i <= 360; i += 15) {
        const pos = projectTo3D(i + rotationY, orbitRadius, 0);
        if (!pos.isOutOfBounds) {
          points.push(`${pos.screenX},${pos.screenY}`);
          hasValidPoints = true;
        }
      }
      
      if (!hasValidPoints || points.length < 4) return null;
      
      return (
        <Path
          key={`orbit-${orbitRadius}`}
          d={`M ${points.join(' L ')} Z`}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="0.5"
          strokeDasharray={index % 2 === 0 ? "3,3" : "5,5"}
        />
      );
    }).filter(Boolean);
  };

  // Рендер планет
  const renderPlanets = () => {
    return chartData.planets.map((planet) => {
      const orbitRadius = planetOrbits[planet.name] || 100;
      const pos = projectTo3D(planet.longitude + rotationY, orbitRadius, 0);
      const size = planetSizes[planet.name] || 6;
      const color = planetColors[planet.name] || colors.primary;
      
      // Пропускаем планету, если она выходит за границы
      if (pos.isOutOfBounds) return null;
      
      // Эффект тени
      const shadowOffsetX = size * 0.3 * Math.sin(rotationX * Math.PI / 180);
      const shadowOffsetY = size * 0.3 * Math.cos(rotationX * Math.PI / 180);
      
      // Эффект глубины
      const depthOpacity = 0.9 - Math.abs(pos.depth) / 500;
      const isVisible = depthOpacity > 0.3;
      
      if (!isVisible) return null;

      return (
        <G 
          key={planet.name}
          onPress={() => setSelectedPlanet(planet)}
        >
          <Defs>
            <RadialGradient
              id={`gradient-${planet.name}`}
              cx="50%"
              cy="50%"
              rx="50%"
              ry="50%"
              fx="30%"
              fy="30%"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor={color} stopOpacity={0.9} />
              <Stop offset="70%" stopColor={color} stopOpacity={0.7} />
              <Stop offset="100%" stopColor={color} stopOpacity={0.4} />
            </RadialGradient>
          </Defs>
          
          {/* Тень планеты */}
          <Circle
            cx={pos.screenX + shadowOffsetX}
            cy={pos.screenY + shadowOffsetY}
            r={size}
            fill="rgba(0,0,0,0.4)"
            opacity={depthOpacity * 0.5}
          />
          
          {/* Планета */}
          <Circle
            cx={pos.screenX}
            cy={pos.screenY}
            r={size}
            fill={`url(#gradient-${planet.name})`}
            opacity={depthOpacity}
            onPress={() => setSelectedPlanet(planet)}
          />
          
          {/* Блик */}
          <Circle
            cx={pos.screenX - size * 0.3}
            cy={pos.screenY - size * 0.3}
            r={size * 0.4}
            fill="rgba(255,255,255,0.6)"
            opacity={depthOpacity}
          />
          
          {/* Кольца Сатурна */}
          {planet.name === 'Сатурн' && (
            <>
              <Circle
                cx={pos.screenX}
                cy={pos.screenY}
                r={size * 1.6}
                fill="none"
                stroke="rgba(222, 184, 135, 0.6)"
                strokeWidth="1.5"
                strokeOpacity={depthOpacity * 0.7}
                strokeDasharray="10,5"
              />
            </>
          )}
          
          {/* Метка планеты */}
          <SvgText
            x={pos.screenX}
            y={pos.screenY - size - 10}
            fill="white"
            fontSize="9"
            textAnchor="middle"
            fontWeight="bold"
            opacity={depthOpacity}
            onPress={() => setSelectedPlanet(planet)}
          >
            {planet.name.substring(0, 3)}
          </SvgText>
        </G>
      );
    }).filter(Boolean);
  };

  // Рендер домов
  const renderHouses = () => {
    return chartData.houses.map((house, index) => {
      const pos = projectTo3D(house + rotationY, 120, 5);
      const outerPos = projectTo3D(house + rotationY, 170, 0);
      
      if (pos.isOutOfBounds || outerPos.isOutOfBounds) return null;
      
      return (
        <G key={`house-${index}`}>
          <Line
            x1={pos.screenX}
            y1={pos.screenY}
            x2={outerPos.screenX}
            y2={outerPos.screenY}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="0.8"
            strokeOpacity={0.3}
            strokeDasharray="2,2"
          />
        </G>
      );
    }).filter(Boolean);
  };

  // Рендер центральной звезды
  const renderCentralStar = () => {
    const centerPos = { screenX: CENTER, screenY: CENTER, depth: 0, isOutOfBounds: false };
    
    return (
      <G>
        <Defs>
          <RadialGradient
            id="central-star-glow"
            cx="50%"
            cy="50%"
            rx="50%"
            ry="50%"
          >
            <Stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
            <Stop offset="70%" stopColor="#FF8C00" stopOpacity="0.5" />
            <Stop offset="100%" stopColor="#FF4500" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        
        <Circle
          cx={centerPos.screenX}
          cy={centerPos.screenY}
          r={16}
          fill="url(#central-star-glow)"
          opacity={0.5}
        />
        
        <Circle
          cx={centerPos.screenX}
          cy={centerPos.screenY}
          r={6}
          fill="#FFD700"
        />
      </G>
    );
  };

  return (
    <View style={styles.container} onLayout={onLayout}>
      <View style={styles.chartWrapper}>
        <Animated.View
          style={[
            styles.chartTransform,
            {
              transform: [
                { 
                  rotateY: rotationYAnim.interpolate({
                    inputRange: [-360, 360],
                    outputRange: ['-360deg', '360deg']
                  })
                },
                { 
                  rotateX: rotationXAnim.interpolate({
                    inputRange: [-15, 45],
                    outputRange: ['-15deg', '45deg']
                  })
                },
                { scale: scaleAnim }
              ]
            }
          ]}
          {...panResponder.panHandlers}
        >
          <Svg width={CHART_SIZE} height={CHART_SIZE} style={styles.svg}>
            {/* Фоновый круг */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={190}
              fill="rgba(10, 10, 26, 0.95)"
            />
            
            {/* Внешняя обводка */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={190}
              fill="none"
              stroke="rgba(108, 92, 231, 0.2)"
              strokeWidth="1.5"
              strokeDasharray="10,5"
            />
            
            {/* Орбиты */}
            {renderOrbits()}
            
            {/* Зодиакальное кольцо */}
            {renderZodiacRing()}
            
            {/* Дома */}
            {renderHouses()}
            
            {/* Планеты */}
            {renderPlanets()}
            
            {/* Центральная звезда */}
            {renderCentralStar()}
          </Svg>
        </Animated.View>
      </View>

      {/* Элементы управления поверх карты */}
      <View style={styles.controlsOverlay}>
        <View style={styles.zoomControls}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => {
              const newScale = Math.min(1.2, scale * 1.1);
              Animated.spring(scaleAnim, {
                toValue: newScale,
                friction: 5,
                useNativeDriver: false,
              }).start();
              setScale(newScale);
            }}
          >
            <Text style={styles.controlText}>+</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => {
              const newScale = Math.max(0.6, scale * 0.9);
              Animated.spring(scaleAnim, {
                toValue: newScale,
                friction: 5,
                useNativeDriver: false,
              }).start();
              setScale(newScale);
            }}
          >
            <Text style={styles.controlText}>-</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => {
              Animated.parallel([
                Animated.spring(rotationYAnim, {
                  toValue: 0,
                  friction: 5,
                  useNativeDriver: false,
                }),
                Animated.spring(rotationXAnim, {
                  toValue: 15,
                  friction: 5,
                  useNativeDriver: false,
                }),
                Animated.spring(scaleAnim, {
                  toValue: 0.8,
                  friction: 5,
                  useNativeDriver: false,
                }),
              ]).start();
              setRotationY(0);
              setRotationX(15);
              setScale(0.8);
            }}
          >
            <Text style={styles.controlText}>⟳</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Информация о выбранной планете */}
      {selectedPlanet && (
        <View style={styles.infoPanel}>
          <View style={styles.infoHeader}>
            <View style={[styles.planetColor, { backgroundColor: planetColors[selectedPlanet.name] }]} />
            <Text style={styles.infoTitle}>{selectedPlanet.name}</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setSelectedPlanet(null)}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.infoDetails}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Знак:</Text>
              <Text style={styles.infoValue}>{selectedPlanet.sign}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Дом:</Text>
              <Text style={styles.infoValue}>{selectedPlanet.house}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Долгота:</Text>
              <Text style={styles.infoValue}>{selectedPlanet.longitude.toFixed(2)}°</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 400, // Фиксированная высота
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    position: 'relative',
    overflow: 'hidden',
  },
  chartWrapper: {
    width: CHART_SIZE,
    height: CHART_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  chartTransform: {
    width: CHART_SIZE,
    height: CHART_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    zIndex: 10,
  },
  zoomControls: {
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
    borderRadius: 20,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5,
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(108, 92, 231, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  controlText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoPanel: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(15, 15, 30, 0.95)',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.6)',
    minWidth: 160,
    maxWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 20,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    paddingBottom: 8,
  },
  planetColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    color: '#AAA',
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoDetails: {
    backgroundColor: 'rgba(30, 30, 50, 0.7)',
    borderRadius: 6,
    padding: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  infoLabel: {
    color: '#AAA',
    fontSize: 12,
  },
  infoValue: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default Advanced3DChart;