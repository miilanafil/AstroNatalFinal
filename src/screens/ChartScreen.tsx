import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { ChartData, BirthData, PlanetPosition } from '../types';
import InteractiveChartWheel from '../components/InteractiveChartWheel';
import { useTheme } from '../context/ThemeContext';
import { getInterpretation } from '../data/completeInterpretations';

const ChartScreen = ({ route, navigation }: any) => {
  const { chartData, birthData } = route.params;
  const { colors } = useTheme();

  const displayDate = () => {
    try {
      if (typeof birthData.date === 'string') {
        return new Date(birthData.date).toLocaleDateString('ru-RU');
      } else {
        return birthData.date.toLocaleDateString('ru-RU');
      }
    } catch (error) {
      return 'Дата не указана';
    }
  };

  const getElementColor = (sign: string): string => {
    const colorsMap: { [key: string]: string } = {
      'Овен': '#FF6B6B', 'Телец': '#4ECDC4', 'Близнецы': '#45B7D1',
      'Рак': '#96CEB4', 'Лев': '#FFEAA7', 'Дева': '#DDA0DD',
      'Весы': '#98D8C8', 'Скорпион': '#F7DC6F', 'Стрелец': '#BB8FCE',
      'Козерог': '#85C1E9', 'Водолей': '#F8C471', 'Рыбы': '#82E0AA'
    };
    return colorsMap[sign] || colors.primary;
  };

  const getZodiacSymbol = (sign: string): string => {
    const symbols: { [key: string]: string } = {
      'Овен': '♈', 'Телец': '♉', 'Близнецы': '♊', 'Рак': '♋',
      'Лев': '♌', 'Дева': '♍', 'Весы': '♎', 'Скорпион': '♏',
      'Стрелец': '♐', 'Козерог': '♑', 'Водолей': '♒', 'Рыбы': '♓'
    };
    return symbols[sign] || '☆';
  };

  const styles = createStyles(colors);

  const renderPlanetCard = (planet: PlanetPosition, index: number) => {
    const interpretation = getInterpretation(planet.name, planet.sign);
    
    return (
      <View key={index} style={styles.planetCard}>
        <View style={styles.planetHeader}>
          <View style={styles.planetInfo}>
            <Text style={styles.planetName}>
              {planet.name} {getPlanetSymbol(planet.name)}
            </Text>
            <View style={styles.planetDetails}>
              <View 
                style={[
                  styles.signBadge, 
                  { backgroundColor: getElementColor(planet.sign) }
                ]}
              >
                <Text style={styles.signText}>
                  {getZodiacSymbol(planet.sign)} {planet.sign}
                </Text>
              </View>
              <Text style={styles.houseText}>Дом {planet.house}</Text>
              <Text style={styles.degreeText}>
                {Math.round(planet.longitude % 30)}°
              </Text>
            </View>
            
            {/* ТОЛКОВАНИЕ */}
            <View style={styles.interpretationContainer}>
              <Text style={styles.interpretationTitle}>📖 Значение:</Text>
              <Text style={styles.interpretationText}>
                {interpretation.description}
              </Text>
              
              {interpretation.keywords && interpretation.keywords.length > 0 && (
                <View style={styles.keywordsContainer}>
                  <Text style={styles.keywordsLabel}>Ключевые слова:</Text>
                  <View style={styles.keywordsList}>
                    {interpretation.keywords.map((keyword, idx) => (
                      <View key={idx} style={styles.keywordBadge}>
                        <Text style={styles.keywordText}>#{keyword}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              
              {interpretation.advice && (
                <View style={styles.adviceContainer}>
                  <Text style={styles.adviceTitle}>💡 Практический совет:</Text>
                  <Text style={styles.adviceText}>{interpretation.advice}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderPlanetPill = (planet: PlanetPosition, index: number) => (
    <View key={index} style={styles.planetPill}>
      <View 
        style={[
          styles.planetDot, 
          { backgroundColor: getElementColor(planet.sign) }
        ]} 
      />
      <Text style={styles.planetPillText}>
        {planet.name} {getZodiacSymbol(planet.sign)} {planet.sign}
      </Text>
    </View>
  );

  const getPlanetSymbol = (planetName: string): string => {
    const symbols: { [key: string]: string } = {
      'Солнце': '☉', 'Луна': '☽', 'Меркурий': '☿', 'Венера': '♀', 
      'Марс': '♂', 'Юпитер': '♃', 'Сатурн': '♄', 'Уран': '♅', 
      'Нептун': '♆', 'Плутон': '♇'
    };
    return symbols[planetName] || '☆';
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>✨ Ваша натальная карта</Text>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.profileButtonText}>👤</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.chartContainer}>
        <InteractiveChartWheel chartData={chartData} />
      </View>

      <View style={styles.quickOverview}>
        <Text style={styles.sectionTitle}>🎯 Ключевые положения</Text>
        <View style={styles.planetGrid}>
          {chartData.planets.slice(0, 6).map(renderPlanetPill)}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🪐 Детали карты</Text>
        {chartData.planets.map(renderPlanetCard)}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📅 Данные рождения</Text>
        <View style={styles.dataGrid}>
          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>Дата</Text>
            <Text style={styles.dataValue}>{displayDate()}</Text>
          </View>
          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>Время</Text>
            <Text style={styles.dataValue}>{birthData.time}</Text>
          </View>
          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>Город</Text>
            <Text style={styles.dataValue}>{birthData.city}</Text>
          </View>
        </View>
      </View>

      {chartData.aspects && chartData.aspects.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💫 Аспекты</Text>
          {chartData.aspects.map((aspect: string, index: number) => (
            <View key={index} style={styles.aspectItem}>
              <Text style={styles.aspectText}>• {aspect}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.saveButtonText}>💾 Сохранить карту</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={() => {}}
        >
          <Text style={styles.shareButtonText}>📤 Поделиться</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  profileButton: {
    backgroundColor: 'rgba(108, 92, 231, 0.2)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.5)',
  },
  profileButtonText: {
    fontSize: 20,
    color: colors.text,
  },
  chartContainer: {
    backgroundColor: colors.card,
    marginHorizontal: 0,
    borderRadius: 20,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  quickOverview: {
    backgroundColor: colors.card,
    marginVertical: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  planetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  planetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(45, 45, 45, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
    minWidth: '48%',
  },
  planetDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  planetPillText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '500',
  },
  section: {
    backgroundColor: colors.card,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  planetCard: {
    backgroundColor: 'rgba(45, 45, 45, 0.8)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  planetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planetInfo: {
    flex: 1,
  },
  planetName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 6,
  },
  planetDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  signBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 10,
  },
  signText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  houseText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginRight: 10,
  },
  degreeText: {
    fontSize: 11,
    color: colors.primaryLight,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  interpretationContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  interpretationTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginBottom: 5,
  },
  interpretationText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
    marginBottom: 10,
  },
  keywordsContainer: {
    marginTop: 8,
  },
  keywordsLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 4,
    fontWeight: '600',
  },
  keywordsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  keywordBadge: {
    backgroundColor: 'rgba(108, 92, 231, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  keywordText: {
    fontSize: 11,
    color: colors.primaryLight,
    fontWeight: '500',
  },
  adviceContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
  },
  adviceTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 4,
  },
  adviceText: {
    fontSize: 12,
    color: colors.text,
    fontStyle: 'italic',
  },
  dataGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dataItem: {
    alignItems: 'center',
    flex: 1,
  },
  dataLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  dataValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  aspectItem: {
    paddingVertical: 6,
  },
  aspectText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  shareButton: {
    flex: 1,
    backgroundColor: 'rgba(225, 232, 237, 0.2)',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ChartScreen;