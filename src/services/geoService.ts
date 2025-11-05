export interface CityInfo {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  formattedAddress: string;
}

// Твой API ключ Geoapify
const GEOAPIFY_API_KEY = '192c3d3ac1244a7dac98de2b754d152c';

// Кэш для часто используемых городов
const cityCache: { [key: string]: CityInfo } = {
  'Москва': { 
    name: 'Москва', 
    country: 'Россия', 
    latitude: 55.7558, 
    longitude: 37.6173, 
    formattedAddress: 'Москва, Россия' 
  },
  'Санкт-Петербург': { 
    name: 'Санкт-Петербург', 
    country: 'Россия', 
    latitude: 59.9343, 
    longitude: 30.3351, 
    formattedAddress: 'Санкт-Петербург, Россия' 
  },
  'Новосибирск': { 
    name: 'Новосибирск', 
    country: 'Россия', 
    latitude: 55.0084, 
    longitude: 82.9357, 
    formattedAddress: 'Новосибирск, Россия' 
  },
  'Екатеринбург': { 
    name: 'Екатеринбург', 
    country: 'Россия', 
    latitude: 56.8389, 
    longitude: 60.6057, 
    formattedAddress: 'Екатеринбург, Россия' 
  },
  'Киев': { 
    name: 'Киев', 
    country: 'Украина', 
    latitude: 50.4501, 
    longitude: 30.5234, 
    formattedAddress: 'Киев, Украина' 
  },
  'Минск': { 
    name: 'Минск', 
    country: 'Беларусь', 
    latitude: 53.9045, 
    longitude: 27.5615, 
    formattedAddress: 'Минск, Беларусь' 
  },
  'Лондон': { 
    name: 'Лондон', 
    country: 'Великобритания', 
    latitude: 51.5074, 
    longitude: -0.1278, 
    formattedAddress: 'Лондон, Великобритания' 
  },
  'Нью-Йорк': { 
    name: 'Нью-Йорк', 
    country: 'США', 
    latitude: 40.7128, 
    longitude: -74.0060, 
    formattedAddress: 'Нью-Йорк, США' 
  },
  'Париж': { 
    name: 'Париж', 
    country: 'Франция', 
    latitude: 48.8566, 
    longitude: 2.3522, 
    formattedAddress: 'Париж, Франция' 
  },
  'Токио': { 
    name: 'Токио', 
    country: 'Япония', 
    latitude: 35.6762, 
    longitude: 139.6503, 
    formattedAddress: 'Токио, Япония' 
  }
};

export const searchCities = async (query: string): Promise<CityInfo[]> => {
  if (!query || query.length < 2) {
    return [];
  }

  // Сначала проверяем кэш
  const cachedResults = Object.values(cityCache).filter(city =>
    city.name.toLowerCase().includes(query.toLowerCase()) ||
    city.country.toLowerCase().includes(query.toLowerCase()) ||
    city.formattedAddress.toLowerCase().includes(query.toLowerCase())
  );

  if (cachedResults.length > 0) {
    return cachedResults;
  }

  try {
    console.log(`🔍 Поиск города: ${query}`);
    
    const response = await fetch(
      `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(query)}&lang=ru&format=json&apiKey=${GEOAPIFY_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📡 Ответ от Geoapify:', data);
    
    if (!data.results) {
      return [];
    }
    
    const cities: CityInfo[] = data.results
      .filter((result: any) => result.city || result.name)
      .map((result: any) => ({
        name: result.city || result.name || 'Неизвестно',
        country: result.country || 'Неизвестно',
        latitude: result.lat,
        longitude: result.lon,
        formattedAddress: result.formatted || `${result.city}, ${result.country}`
      }))
      .filter((city: CityInfo, index: number, self: CityInfo[]) => 
        index === self.findIndex(c => 
          c.name === city.name && c.country === city.country
        )
      )
      .slice(0, 10);
    
    console.log(`🎯 Найдено городов: ${cities.length}`);
    return cities;
    
  } catch (error) {
    console.error('❌ Ошибка поиска городов:', error);
    
    // Fallback: возвращаем города из кэша
    const fallbackResults = Object.values(cityCache).filter(city =>
      city.name.toLowerCase().includes(query.toLowerCase())
    );
    
    return fallbackResults;
  }
};

export const getCityByCoordinates = async (lat: number, lon: number): Promise<CityInfo | null> => {
  try {
    console.log(`📍 Поиск города по координатам: ${lat}, ${lon}`);
    
    const response = await fetch(
      `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&lang=ru&format=json&apiKey=${GEOAPIFY_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const cityInfo: CityInfo = {
        name: result.city || result.name || 'Неизвестно',
        country: result.country || 'Неизвестно',
        latitude: result.lat,
        longitude: result.lon,
        formattedAddress: result.formatted || `${result.city}, ${result.country}`
      };
      
      console.log('📍 Найден город:', cityInfo);
      return cityInfo;
    }
    
    return null;
  } catch (error) {
    console.error('❌ Ошибка обратного геокодирования:', error);
    return null;
  }
};

// Получить текущее местоположение пользователя
export const getCurrentLocation = (): Promise<CityInfo> => {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Геолокация не поддерживается в этой среде'));
      return;
    }

    console.log('📍 Запрос геолокации...');
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        console.log(`📍 Получены координаты: ${latitude}, ${longitude}`);
        
        try {
          const city = await getCityByCoordinates(latitude, longitude);
          
          if (city) {
            resolve(city);
          } else {
            resolve({
              name: 'Текущее местоположение',
              country: 'Неизвестно',
              latitude,
              longitude,
              formattedAddress: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
            });
          }
        } catch (error) {
          reject(error);
        }
      },
      (error) => {
        console.error('❌ Ошибка геолокации:', error);
        
        let errorMessage = 'Не удалось определить местоположение';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Доступ к геолокации запрещен';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Информация о местоположении недоступна';
            break;
          case error.TIMEOUT:
            errorMessage = 'Время ожидания геолокации истекло';
            break;
        }
        
        reject(new Error(errorMessage));
      },
      { 
        enableHighAccuracy: true, 
        timeout: 15000, 
        maximumAge: 60000 
      }
    );
  });
};

// Тестовая функция для проверки API
export const testGeoapifyAPI = async (): Promise<boolean> => {
  try {
    const response = await fetch(
      `https://api.geoapify.com/v1/geocode/search?text=Москва&apiKey=${GEOAPIFY_API_KEY}`
    );
    
    if (response.ok) {
      console.log('✅ Geoapify API работает корректно');
      return true;
    } else {
      console.error('❌ Geoapify API недоступен');
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка тестирования Geoapify API:', error);
    return false;
  }
};