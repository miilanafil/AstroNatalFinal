import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Alert, 
  StyleSheet, 
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  FlatList,
  ActivityIndicator
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BirthData } from '../types';
import { calculateNatalChart } from '../utils/realAstroCalculations';
import { saveChartCalculation } from '../services/chartService';
import { useTheme } from '../context/ThemeContext';
import { searchCities, CityInfo, getCurrentLocation, testGeoapifyAPI } from '../services/geoService';

export default function BirthDataScreen({ navigation }: any) {
  const { colors } = useTheme();
  const [birthData, setBirthData] = useState<BirthData>({
    date: new Date(2000, 0, 1),
    time: '12:00',
    latitude: 55.7558,
    longitude: 37.6173,
    city: 'Москва',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CityInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(true);

  const styles = createStyles(colors);

  // Проверка API при загрузке
  useEffect(() => {
    const checkAPI = async () => {
      const isAvailable = await testGeoapifyAPI();
      setApiAvailable(isAvailable);
      if (!isAvailable) {
        console.log(' Используются только базовые города');
      }
    };
    checkAPI();
  }, []);

  // Поиск городов при изменении запроса
  useEffect(() => {
    const search = async () => {
      if (cityQuery.length >= 2) {
        setIsSearching(true);
        const results = await searchCities(cityQuery);
        setSearchResults(results);
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    };

    const timeoutId = setTimeout(search, 500);
    return () => clearTimeout(timeoutId);
  }, [cityQuery]);

  const handleSaveChart = async (chartData: any) => {
    try {
      const chartName = `Карта от ${new Date().toLocaleDateString('ru-RU')}`;
      const result = await saveChartCalculation(birthData, chartData, chartName);
      
      if (result.error) {
        Alert.alert('Ошибка сохранения', result.error);
      } else {
        Alert.alert('Успех!', 'Натальная карта сохранена в облако! 🌟');
        navigation.navigate('History');
      }
    } catch (error) {
      console.error('Ошибка в handleSaveChart:', error);
      Alert.alert('Ошибка', 'Не удалось сохранить расчет');
    }
  };

  const handleCalculate = async () => {
    // Валидация данных
    if (!birthData.date || !birthData.time || !birthData.city) {
      Alert.alert('Ошибка', 'Заполните все поля');
      return;
    }

    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(birthData.time)) {
      Alert.alert('Ошибка', 'Введите время в формате ЧЧ:ММ (например, 14:30)');
      return;
    }

    // Проверка валидности даты
    const now = new Date();
    const birthDate = birthData.date;
    if (birthDate > now) {
      Alert.alert('Ошибка', 'Дата рождения не может быть в будущем');
      return;
    }

    // Рассчитываем возраст для информативности
    const age = now.getFullYear() - birthDate.getFullYear();
    if (age > 120) {
      Alert.alert('Внимание', 'Возраст более 120 лет. Проверьте дату рождения.');
    }

    setIsCalculating(true);

    try {
      console.log(' Начинаем расчет натальной карты...');
      console.log(' Данные:', {
        date: birthData.date.toLocaleDateString(),
        time: birthData.time,
        city: birthData.city,
        coords: [birthData.latitude, birthData.longitude]
      });

      const chartData = await calculateNatalChart(birthData);
      
      console.log(' Расчет завершен успешно!');
      console.log(' Результаты:', {
        планет: chartData.planets.length,
        домов: chartData.houses.length,
        аспектов: chartData.aspects.length
      });

      setIsCalculating(false);
      
      Alert.alert(
        '✨ Расчет завершен!',
        `Рассчитано: ${chartData.planets.length} планет, ${chartData.aspects.length} аспектов`,
        [
          {
            text: 'Посмотреть карту',
            onPress: () => navigation.navigate('ChartScreen', { 
              chartData,
              birthData: {
                ...birthData,
                date: birthData.date.toISOString() // Конвертируем для сериализации
              }
            })
          },
          {
            text: 'Сохранить и посмотреть',
            onPress: async () => {
              await handleSaveChart(chartData);
              navigation.navigate('ChartScreen', { 
                chartData,
                birthData: {
                  ...birthData,
                  date: birthData.date.toISOString()
                }
              });
            }
          },
          {
            text: 'Только сохранить',
            onPress: () => handleSaveChart(chartData)
          },
          {
            text: 'Отмена',
            style: 'cancel'
          }
        ]
      );
    } catch (error: any) {
      setIsCalculating(false);
      console.error(' Ошибка в расчетах:', error);
      
      let errorMessage = 'Не удалось рассчитать натальную карту';
      if (error.message?.includes('network')) {
        errorMessage = 'Проблемы с сетью. Проверьте подключение';
      } else if (error.message?.includes('time')) {
        errorMessage = 'Ошибка в данных времени. Проверьте формат ЧЧ:ММ';
      } else if (error.message?.includes('date')) {
        errorMessage = 'Некорректная дата рождения';
      }
      
      Alert.alert('Ошибка расчета', errorMessage);
    }
  };

  const selectCity = (city: CityInfo) => {
    setBirthData({
      ...birthData,
      city: city.formattedAddress,
      latitude: city.latitude,
      longitude: city.longitude
    });
    setShowCitySearch(false);
    setCityQuery('');
  };

  const useCurrentLocation = async () => {
    try {
      Alert.alert(
        'Определение местоположения', 
        'Разрешите доступ к вашему местоположению для автоматического определения города',
        [{ text: 'OK' }]
      );
      
      const location = await getCurrentLocation();
      setBirthData({
        ...birthData,
        city: location.formattedAddress,
        latitude: location.latitude,
        longitude: location.longitude
      });
      setShowCitySearch(false);
      
      Alert.alert('Успех!', `Местоположение определено: ${location.formattedAddress}`);
      
    } catch (error: any) {
      Alert.alert('Ошибка', error.message || 'Не удалось определить ваше местоположение');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setBirthData({ ...birthData, date: selectedDate });
    }
  };

  const renderCityItem = ({ item }: { item: CityInfo }) => (
    <TouchableOpacity 
      style={styles.cityItem}
      onPress={() => selectCity(item)}
    >
      <Text style={styles.cityName}>{item.name}</Text>
      <Text style={styles.cityCountry}>{item.country}</Text>
      <Text style={styles.cityCoords}>
        {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Хедер */}
      <View style={styles.header}>
        <Text style={styles.title}> Введите данные о рождении</Text>
      </View>

      {!apiAvailable && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
             Поиск городов временно недоступен. Используются базовые города.
          </Text>
        </View>
      )}
      
      {/* Дата рождения */}
      <Text style={styles.label}>Дата рождения *</Text>
      <TouchableOpacity 
        style={styles.dateButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.dateButtonText}>
           {birthData.date.toLocaleDateString('ru-RU')}
        </Text>
        <Text style={styles.dateHint}>Нажмите чтобы выбрать дату</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={birthData.date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
          maximumDate={new Date()}
          minimumDate={new Date(1900, 0, 1)}
          locale="ru-RU"
          textColor="#FFFFFF" 
          themeVariant="dark" 
        />
      )}
      
      {/* Время рождения */}
      <Text style={styles.label}>Время рождения *</Text>
      <TextInput
        style={styles.input}
        placeholder="ЧЧ:ММ (например, 14:30)"
        placeholderTextColor={colors.textSecondary}
        value={birthData.time}
        onChangeText={(text) => setBirthData({ ...birthData, time: text })}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />
      
      {/* Место рождения */}
      <Text style={styles.label}>Место рождения *</Text>
      <TouchableOpacity 
        style={styles.cityInput}
        onPress={() => setShowCitySearch(true)}
      >
        <Text style={styles.cityInputText}>
           {birthData.city}
        </Text>
        <Text style={styles.cityHint}>Нажмите чтобы выбрать город</Text>
      </TouchableOpacity>

      {/* Координаты */}
      <Text style={styles.label}>Координаты</Text>
      <View style={styles.coordsContainer}>
        <View style={styles.coordInput}>
          <Text style={styles.coordLabel}>Широта</Text>
          <Text style={styles.coordText}>
            {birthData.latitude.toFixed(6)}
          </Text>
        </View>
        <View style={styles.coordInput}>
          <Text style={styles.coordLabel}>Долгота</Text>
          <Text style={styles.coordText}>
            {birthData.longitude.toFixed(6)}
          </Text>
        </View>
      </View>

      {/* Кнопка расчета */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.calculateButton, isCalculating && styles.calculateButtonDisabled]}
          onPress={handleCalculate}
          disabled={isCalculating}
        >
          {isCalculating ? (
            <View style={styles.calculatingContainer}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.calculateButtonText}> Расчет...</Text>
            </View>
          ) : (
            <Text style={styles.calculateButtonText}>Рассчитать натальную карту</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Кнопки навигации */}
      <TouchableOpacity 
        style={styles.historyButton}
        onPress={() => navigation.navigate('History')}
      >
        <Text style={styles.historyButtonText}>История моих расчетов</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.profileButton}
        onPress={() => navigation.navigate('Profile')}
      >
        <Text style={styles.profileButtonText}>Мой профиль</Text>
      </TouchableOpacity>

      {/* Модальное окно поиска городов */}
      <Modal
        visible={showCitySearch}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCitySearch(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}> Выберите город</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowCitySearch(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Введите название города..."
              placeholderTextColor={colors.textSecondary}
              value={cityQuery}
              onChangeText={setCityQuery}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <TouchableOpacity 
              style={styles.locationButton}
              onPress={useCurrentLocation}
            >
              <Text style={styles.locationButtonText}> Мое местоположение</Text>
            </TouchableOpacity>
          </View>

          {isSearching ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Поиск городов...</Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={renderCityItem}
              keyExtractor={(item, index) => `${item.name}-${index}-${item.latitude}`}
              style={styles.resultsList}
              ListEmptyComponent={
                cityQuery.length >= 2 ? (
                  <Text style={styles.noResults}>Городы не найдены</Text>
                ) : (
                  <Text style={styles.noResults}>Введите название города (минимум 2 символа)</Text>
                )
              }
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  warningBox: {
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
    marginBottom: 20,
  },
  warningText: {
    color: '#ffc107',
    fontSize: 14,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: colors.text,
  },
  dateButton: {
    height: 60,
    borderColor: colors.primary,
    borderWidth: 2,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dateButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  dateHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  input: {
    height: 50,
    borderColor: colors.border,
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: colors.text,
  },
  cityInput: {
    height: 60,
    borderColor: colors.primary,
    borderWidth: 2,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  cityInputText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  cityHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  coordsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  coordInput: {
    flex: 1,
    marginHorizontal: 5,
  },
  coordLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  coordText: {
    height: 40,
    borderColor: colors.border,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 8,
    fontSize: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 40,
  },
  buttonContainer: {
    marginTop: 10,
    marginBottom: 15,
  },
  calculateButton: {
    backgroundColor: colors.primary,
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  calculateButtonDisabled: {
    opacity: 0.7,
  },
  calculatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyButton: {
    backgroundColor: colors.success,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  historyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileButton: {
    backgroundColor: colors.cardLight,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Стили для модального окна
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: colors.text,
  },
  searchContainer: {
    padding: 20,
  },
  searchInput: {
    height: 50,
    borderColor: colors.border,
    borderWidth: 1,
    paddingHorizontal: 15,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: colors.card,
    color: colors.text,
    marginBottom: 10,
  },
  locationButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  locationButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: colors.textSecondary,
  },
  resultsList: {
    flex: 1,
  },
  cityItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  cityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  cityCountry: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  cityCoords: {
    fontSize: 12,
    color: colors.primary,
  },
  noResults: {
    textAlign: 'center',
    padding: 20,
    color: colors.textSecondary,
    fontSize: 16,
  },
});