import React, { useState, useRef } from 'react';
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
const CHART_SIZE = Math.min(width, height) - 80;
const CENTER = CHART_SIZE / 2;

interface Stable3DChartProps {
  chartData: ChartData;
  interactive?: boolean;
}

const Stable3DChart: React.FC<Stable3DChartProps> = ({ 
  chartData, 
  interactive = true 
}) => {
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetPosition | null>(null);
  
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Простая функция для 2D координат (без 3D перспективы)
  const getPosition = (angle: number, radius: number) => {
    const rad = (angle - 90) * Math.PI / 180;
    return {
      x: CENTER + radius * Math.cos(rad),
      y: CENTER + radius * Math.sin(rad),
    };
  };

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
      Animated.spring(rotationAnim, {
        toValue: rotation,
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

  // Орбиты планет (разные уровни для 3D эффекта)
  const planetOrbits = [
    { radius: 40, offset: 5 },  // Внутренний слой
    { radius: 70, offset: 10 }, // Средний слой
    { radius: 100, offset: 15 }, // Внешний слой
    { radius: 130, offset: 20 },
    { radius: 160, offset: 25 },
  ];

  // Распределяем планеты по орбитам
  const getPlanetOrbit = (planetIndex: number) => {
    const orbitIndex = planetIndex % planetOrbits.length;
    return planetOrbits[orbitIndex];
  };

  // Знаки зодиака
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

  // Рендер фоновых слоев для 3D эффекта
  const renderBackgroundLayers = () => {
    return planetOrbits.map((orbit, index) => (
      <Circle
        key={`layer-${index}`}
        cx={CENTER}
        cy={CENTER}
        r={orbit.radius}
        fill="none"
        stroke={`rgba(108, 92, 231, ${0.1 - index * 0.02})`}
        strokeWidth="1"
        strokeDasharray="5,3"
      />
    ));
  };

  // Рендер зодиакального кольца
  const renderZodiacRing = () => {
    return zodiacSigns.map((sign, index) => {
      const angle = index * 30 + rotation;
      const pos = getPosition(angle, 180);
      
      return (
        <G key={sign.sign}>
          {/* Сектор знака */}
          <Path
            d={`
              M ${CENTER},${CENTER}
              L ${getPosition(angle - 15, 160).x},${getPosition(angle - 15, 160).y}
              A 160 160 0 0 1 ${getPosition(angle + 15, 160).x},${getPosition(angle + 15, 160).y}
              Z
            `}
            fill={sign.color}
            fillOpacity={0.1}
          />
          
          {/* Символ знака */}
          <SvgText
            x={pos.x}
            y={pos.y}
            fill="white"
            fontSize="18"
            textAnchor="middle"
            alignmentBaseline="middle"
            fontWeight="bold"
            rotation={angle + 90}
          >
            {sign.symbol}
          </SvgText>
          
          {/* Название знака */}
          <SvgText
            x={getPosition(angle, 140).x}
            y={getPosition(angle, 140).y}
            fill="#AAA"
            fontSize="10"
            textAnchor="middle"
            alignmentBaseline="middle"
            rotation={angle + 90}
          >
            {sign.sign}
          </SvgText>
        </G>
      );
    });
  };

  // Рендер планет с 3D эффектом через тени и смещения
  const renderPlanets = () => {
    return chartData.planets.map((planet, index) => {
      const orbit = getPlanetOrbit(index);
      const angle = planet.longitude + rotation;
      const pos = getPosition(angle, orbit.radius);
      const color = planetColors[planet.name] || colors.primary;
      
      // Размер планет в зависимости от типа
      const size = 
        planet.name === 'Солнце' ? 12 :
        planet.name === 'Юпитер' ? 11 :
        planet.name === 'Сатурн' ? 10 :
        planet.name === 'Нептун' || planet.name === 'Уран' ? 8 :
        planet.name === 'Венера' || planet.name === 'Марс' ? 7 : 6;
      
      // Смещение для 3D эффекта (тень)
      const shadowOffset = orbit.offset;
      const shadowAngle = angle - 45; // Тень под углом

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
            >
              <Stop offset="0%" stopColor={color} stopOpacity="0.9" />
              <Stop offset="70%" stopColor={color} stopOpacity="0.7" />
              <Stop offset="100%" stopColor={color} stopOpacity="0.4" />
            </RadialGradient>
          </Defs>
          
          {/* Тень для 3D эффекта */}
          <Circle
            cx={pos.x + shadowOffset * Math.cos(shadowAngle * Math.PI / 180)}
            cy={pos.y + shadowOffset * Math.sin(shadowAngle * Math.PI / 180)}
            r={size}
            fill="rgba(0,0,0,0.3)"
          />
          
          {/* Планета */}
          <Circle
            cx={pos.x}
            cy={pos.y}
            r={size}
            fill={`url(#gradient-${planet.name})`}
            onPress={() => setSelectedPlanet(planet)}
          />
          
          {/* Блик на планете */}
          <Circle
            cx={pos.x - size * 0.3}
            cy={pos.y - size * 0.3}
            r={size * 0.4}
            fill="rgba(255,255,255,0.6)"
          />
          
          {/* Кольца Сатурна */}
          {planet.name === 'Сатурн' && (
            <>
              <Circle
                cx={pos.x}
                cy={pos.y}
                r={size * 1.8}
                fill="none"
                stroke="rgba(222, 184, 135, 0.6)"
                strokeWidth="1.5"
                strokeDasharray="10,5"
              />
            </>
          )}
          
          {/* Метка планеты */}
          <SvgText
            x={pos.x}
            y={pos.y - size - 12}
            fill="white"
            fontSize="10"
            textAnchor="middle"
            fontWeight="bold"
            onPress={() => setSelectedPlanet(planet)}
          >
            {planet.name.substring(0, 3)}
          </SvgText>
          
          {/* Дополнительная информация при нажатии */}
          {selectedPlanet?.name === planet.name && (
            <G>
              <Circle
                cx={pos.x}
                cy={pos.y}
                r={size + 4}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeOpacity="0.8"
              />
            </G>
          )}
        </G>
      );
    });
  };

  // Рендер домов
  const renderHouses = () => {
    return chartData.houses.map((house, index) => {
      const angle = house + rotation;
      const innerPos = getPosition(angle, 50);
      const outerPos = getPosition(angle, 170);
      
      return (
        <G key={`house-${index}`}>
          {/* Линия дома */}
          <Line
            x1={innerPos.x}
            y1={innerPos.y}
            x2={outerPos.x}
            y2={outerPos.y}
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
            strokeDasharray="3,3"
          />
          
          {/* Номер дома */}
          <SvgText
            x={getPosition(angle, 35).x}
            y={getPosition(angle, 35).y}
            fill="#888"
            fontSize="10"
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            {index + 1}
          </SvgText>
        </G>
      );
    });
  };

  // Рендер центра
  const renderCenter = () => {
    return (
      <G>
        <Defs>
          <RadialGradient
            id="center-glow"
            cx="50%"
            cy="50%"
            rx="50%"
            ry="50%"
          >
            <Stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
            <Stop offset="100%" stopColor="#FF4500" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        
        {/* Свечение */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={20}
          fill="url(#center-glow)"
          opacity="0.6"
        />
        
        {/* Центральный круг */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={8}
          fill="#FFD700"
        />
        
        {/* Точка в центре */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={3}
          fill="#FFFFFF"
        />
      </G>
    );
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.chartWrapper,
          {
            transform: [
              { 
                rotate: rotationAnim.interpolate({
                  inputRange: [-360, 360],
                  outputRange: ['-360deg', '360deg']
                })
              },
              { scale: scaleAnim }
            ]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <Svg width={CHART_SIZE} height={CHART_SIZE}>
          {/* Фоновый круг */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={190}
            fill="rgba(15, 15, 30, 0.95)"
            stroke="rgba(108, 92, 231, 0.2)"
            strokeWidth="2"
          />
          
          {/* Фоновые слои */}
          {renderBackgroundLayers()}
          
          {/* Зодиакальное кольцо */}
          {renderZodiacRing()}
          
          {/* Дома */}
          {renderHouses()}
          
          {/* Планеты */}
          {renderPlanets()}
          
          {/* Центр */}
          {renderCenter()}
        </Svg>
      </Animated.View>

      {/* Элементы управления */}
      <View style={styles.controls}>
        <View style={styles.zoomControls}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => {
              const newScale = Math.min(1.5, scale * 1.1);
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
              const newScale = Math.max(0.7, scale * 0.9);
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
              Animated.spring(rotationAnim, {
                toValue: 0,
                friction: 5,
                useNativeDriver: false,
              }).start();
              Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                useNativeDriver: false,
              }).start();
              setRotation(0);
              setScale(1);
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
            <View 
              style={[
                styles.planetIndicator, 
                { backgroundColor: planetColors[selectedPlanet.name] }
              ]} 
            />
            <Text style={styles.infoTitle}>{selectedPlanet.name}</Text>
            <TouchableOpacity 
              onPress={() => setSelectedPlanet(null)}
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.infoDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Знак:</Text>
              <Text style={styles.detailValue}>{selectedPlanet.sign}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Дом:</Text>
              <Text style={styles.detailValue}>{selectedPlanet.house}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Долгота:</Text>
              <Text style={styles.detailValue}>{selectedPlanet.longitude.toFixed(1)}°</Text>
            </View>
          </View>
        </View>
      )}

      {/* Подсказка */}
      <View style={styles.hintBox}>
        <Text style={styles.hintText}>👆 Вращайте карту движением пальца</Text>
        <Text style={styles.hintText}>+/- для изменения масштаба</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  chartWrapper: {
    width: CHART_SIZE,
    height: CHART_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    zIndex: 10,
  },
  zoomControls: {
    backgroundColor: 'rgba(20, 20, 40, 0.9)',
    borderRadius: 20,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 5,
  },
  controlButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(108, 92, 231, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  controlText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  infoPanel: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: 'rgba(15, 15, 30, 0.95)',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.7)',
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
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    paddingBottom: 8,
  },
  planetIndicator: {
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
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoDetails: {
    backgroundColor: 'rgba(30, 30, 50, 0.7)',
    borderRadius: 6,
    padding: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  detailLabel: {
    color: '#AAA',
    fontSize: 12,
  },
  detailValue: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  hintBox: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    backgroundColor: 'rgba(20, 20, 40, 0.8)',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.3)',
    maxWidth: 180,
  },
  hintText: {
    color: '#AAA',
    fontSize: 10,
    textAlign: 'center',
    marginVertical: 2,
  },
});

export default Stable3DChart;