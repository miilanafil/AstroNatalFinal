import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { ChartData, BirthData, PlanetPosition } from '../types';
import InteractiveChartWheel from '../components/InteractiveChartWheel';
import { useTheme } from '../context/ThemeContext';

const ChartScreen = ({ route, navigation }: any) => {
  const { chartData, birthData } = route.params;
  const { isDark, toggleTheme } = useTheme();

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
    const colors: { [key: string]: string } = {
      'Овен': '#FF6B6B', 'Телец': '#4ECDC4', 'Близнецы': '#45B7D1',
      'Рак': '#96CEB4', 'Лев': '#FFEAA7', 'Дева': '#DDA0DD',
      'Весы': '#98D8C8', 'Скорпион': '#F7DC6F', 'Стрелец': '#BB8FCE',
      'Козерог': '#85C1E9', 'Водолей': '#F8C471', 'Рыбы': '#82E0AA'
    };
    return colors[sign] || '#6c5ce7';
  };

  const getZodiacSymbol = (sign: string): string => {
    const symbols: { [key: string]: string } = {
      'Овен': '♈', 'Телец': '♉', 'Близнецы': '♊', 'Рак': '♋',
      'Лев': '♌', 'Дева': '♍', 'Весы': '♎', 'Скорпион': '♏',
      'Стрелец': '♐', 'Козерог': '♑', 'Водолей': '♒', 'Рыбы': '♓'
    };
    return symbols[sign] || '☆';
  };

  const themeColors = {
    background: isDark ? '#0a0a0a' : '#f8f9fa',
    text: isDark ? '#ffffff' : '#2d3436',
    secondaryText: isDark ? '#b2bec3' : '#636e72',
    card: isDark ? '#1a1a1a' : '#ffffff',
    border: isDark ? '#333333' : '#e1e8ed',
  };

  const styles = createStyles(themeColors, isDark);

  const renderPlanetCard = (planet: PlanetPosition, index: number) => (
    <View key={index} style={styles.planetCard}>
      <View style={styles.planetHeader}>
        <View style={styles.planetInfo}>
          <Text style={styles.planetName}>{planet.name}</Text>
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
          </View>
        </View>
        <View style={[styles.planetSymbol, { backgroundColor: getElementColor(planet.sign) }]}>
          <Text style={styles.symbolText}>
            {getPlanetSymbol(planet.name)}
          </Text>
        </View>
      </View>
    </View>
  );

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
      {/* Хедер с переключателем темы */}
      <View style={styles.header}>
        <Text style={styles.title}>✨ Ваша натальная карта</Text>
        <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
          <Text style={styles.themeToggleText}>
            {isDark ? '☀️' : '🌙'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Интерактивная круговая диаграмма */}
      <View style={styles.chartContainer}>
        <InteractiveChartWheel chartData={chartData} />
      </View>

      {/* Быстрый обзор */}
      <View style={styles.quickOverview}>
        <Text style={styles.sectionTitle}>🎯 Ключевые положения</Text>
        <View style={styles.planetGrid}>
          {chartData.planets.slice(0, 6).map(renderPlanetPill)}
        </View>
      </View>

      {/* Детальная информация */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🪐 Детали карты</Text>
        {chartData.planets.map(renderPlanetCard)}
      </View>

      {/* Данные рождения */}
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

      {/* Аспекты */}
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

      {/* Кнопки действий */}
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.saveButtonText}>💾 Сохранить карту</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={() => {/* Функция поделиться */}}
        >
          <Text style={styles.shareButtonText}>📤 Поделиться</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  themeToggle: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: colors.card,
  },
  themeToggleText: {
    fontSize: 20,
  },
  chartContainer: {
    backgroundColor: colors.card,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  quickOverview: {
    backgroundColor: colors.card,
    margin: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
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
    backgroundColor: isDark ? '#2d2d2d' : '#f8f9fa',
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
    margin: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  planetCard: {
    backgroundColor: isDark ? '#2d2d2d' : '#f8f9fa',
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
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 6,
  },
  planetDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 10,
  },
  signText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  houseText: {
    fontSize: 12,
    color: colors.secondaryText,
  },
  planetSymbol: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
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
    color: colors.secondaryText,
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
    margin: 20,
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#6c5ce7',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#6c5ce7',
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
    backgroundColor: isDark ? '#333' : '#e1e8ed',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
  },
  shareButtonText: {
    color: isDark ? '#fff' : '#2d3436',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ChartScreen;