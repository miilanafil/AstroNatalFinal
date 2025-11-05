import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  StyleSheet, 
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import { getUserCharts } from '../services/chartService';

export default function HistoryScreen({ navigation }: any) {
  const [charts, setCharts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCharts = async () => {
    const result = await getUserCharts();
    
    if (result.error) {
      Alert.alert('Ошибка', 'Не удалось загрузить историю');
    } else {
      setCharts(result.charts);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    loadCharts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadCharts();
  };

  const renderChartItem = ({ item }: any) => {
    const displayDate = () => {
      try {
        if (item.createdAt && typeof item.createdAt.toDate === 'function') {
          return new Date(item.createdAt.toDate()).toLocaleDateString('ru-RU');
        } else if (item.createdAt) {
          return new Date(item.createdAt).toLocaleDateString('ru-RU');
        } else {
          return 'Дата не указана';
        }
      } catch (error) {
        return 'Ошибка даты';
      }
    };

    return (
      <TouchableOpacity 
        style={styles.chartItem}
        onPress={() => navigation.navigate('ChartScreen', { 
          chartData: item.chartData,
          birthData: item.birthData 
        })}
      >
        <Text style={styles.chartName}>📊 {item.chartName}</Text>
        <Text style={styles.chartDate}>📅 {displayDate()}</Text>
        <Text style={styles.chartInfo}>
          🏙️ {item.birthData.city}, ⏰ {item.birthData.time}
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8a2be2" />
        <Text style={styles.loadingText}>Загрузка истории...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Хедер */}
      <View style={styles.header}>
        <Text style={styles.title}>📚 История расчетов</Text>
      </View>
      
      {charts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>📭 У вас пока нет сохраненных расчетов</Text>
          <Text style={styles.emptySubtext}>
            Рассчитайте свою первую натальную карту!
          </Text>
          <TouchableOpacity 
            style={styles.calculateButton}
            onPress={() => navigation.navigate('BirthData')}
          >
            <Text style={styles.calculateButtonText}>✨ Рассчитать карту</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={charts}
          renderItem={renderChartItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor="#ffffff"
              colors={['#8a2be2']}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'transparent',
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(138, 43, 226, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartItem: {
    backgroundColor: 'rgba(30, 30, 60, 0.8)',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#8a2be2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  chartName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  chartDate: {
    fontSize: 14,
    color: '#a0a0cc',
    marginBottom: 3,
  },
  chartInfo: {
    fontSize: 12,
    color: '#8a2be2',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#a0a0cc',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#a0a0cc',
    textAlign: 'center',
    marginBottom: 20,
  },
  calculateButton: {
    backgroundColor: '#8a2be2',
    padding: 15,
    borderRadius: 10,
    minWidth: 200,
    alignItems: 'center',
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 10,
    color: '#a0a0cc',
  },
});