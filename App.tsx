import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './src/config/firebase';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import AnimatedSpaceBackground from './src/components/AnimatedSpaceBackground';
import BirthDataScreen from './src/screens/BirthDataScreen';
import ChartScreen from './src/screens/ChartScreen';
import AuthScreen from './src/screens/AuthScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import EmailVerificationScreen from './src/screens/EmailVerificationScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { setupSwissEph } from './src/utils/swissEphSetup';

const Stack = createStackNavigator();

// Фиксированная темная тема для космоса
const darkColors = {
  primary: '#6c5ce7',
  primaryLight: '#a29bfe',
  primaryDark: '#5649c0',
  background: 'transparent',
  card: 'rgba(26, 26, 46, 0.95)',
  cardLight: 'rgba(40, 40, 60, 0.8)',
  text: '#ffffff',
  textSecondary: '#b2bec3',
  border: '#404040',
  success: '#00b894',
  warning: '#fdcb6e',
  error: '#e74c3c',
  info: '#0984e3',
};

const customTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: darkColors.primary,
    background: 'transparent',
    card: darkColors.card,
    text: darkColors.text,
    border: darkColors.border,
  },
};

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { colors } = useTheme();

  // Инициализация астрологических расчетов
  useEffect(() => {
    const initializeAstro = async () => {
      try {
        console.log('🌌 Инициализация астрологических расчетов...');
        await setupSwissEph();
        console.log('✅ Астрологические расчеты готовы');
      } catch (error) {
        console.error('❌ Ошибка инициализации астрологии:', error);
        // Продолжаем с fallback функциями
      }
    };

    initializeAstro();
  }, []);

  // Проверка состояния аутентификации
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1 }}>
        <AnimatedSpaceBackground />
        <View style={{ 
          flex: 1, 
          justifyContent: 'center', 
          alignItems: 'center',
          backgroundColor: 'transparent' 
        }}>
          <ActivityIndicator size="large" color={darkColors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <AnimatedSpaceBackground />
      <NavigationContainer theme={customTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: 'transparent',
              elevation: 0,
              shadowOpacity: 0,
              borderBottomWidth: 0,
            },
            headerTintColor: darkColors.text,
            headerTitleStyle: {
              fontWeight: '700',
              fontSize: 18,
            },
            headerBackground: () => (
              <View style={{ 
                flex: 1, 
                backgroundColor: darkColors.card,
                opacity: 0.95,
                borderBottomLeftRadius: 20,
                borderBottomRightRadius: 20,
              }} />
            ),
            cardStyle: {
              backgroundColor: 'transparent',
            },
            cardOverlayEnabled: true,
            presentation: 'card',
          }}
        >
          {!user ? (
            // Неавторизованный пользователь
            <Stack.Screen 
              name="Auth" 
              component={AuthScreen}
              options={{ 
                title: 'AstroNatal',
                headerShown: false
              }}
            />
          ) : (
            // Авторизованный пользователь
            <>
              <Stack.Screen 
                name="BirthData" 
                component={BirthDataScreen}
                options={({ navigation }) => ({ 
                  title: 'Натальная карта',
                  headerShown: true,
                  headerRight: () => (
                    <View style={{ flexDirection: 'row', marginRight: 15 }}>
                      <TouchableOpacity 
                        onPress={() => navigation.navigate('History')}
                        style={{ marginRight: 20 }}
                      >
                        <Text style={{ fontSize: 24 }}>📚</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => navigation.navigate('Profile')}
                      >
                        <Text style={{ fontSize: 24 }}>👤</Text>
                      </TouchableOpacity>
                    </View>
                  ),
                })}
              />
              
              <Stack.Screen 
                name="ChartScreen" 
                component={ChartScreen}
                options={({ navigation }) => ({ 
                  title: 'Ваша карта',
                  headerShown: true,
                  headerRight: () => (
                    <View style={{ flexDirection: 'row', marginRight: 15 }}>
                      <TouchableOpacity 
                        onPress={() => navigation.navigate('History')}
                        style={{ marginRight: 20 }}
                      >
                        <Text style={{ fontSize: 24 }}>📚</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => navigation.navigate('Profile')}
                      >
                        <Text style={{ fontSize: 24 }}>👤</Text>
                      </TouchableOpacity>
                    </View>
                  ),
                })}
              />
              
              <Stack.Screen 
                name="History" 
                component={HistoryScreen}
                options={({ navigation }) => ({ 
                  title: 'История расчетов',
                  headerShown: true,
                  headerRight: () => (
                    <TouchableOpacity 
                      onPress={() => navigation.navigate('Profile')}
                      style={{ marginRight: 15 }}
                    >
                      <Text style={{ fontSize: 24 }}>👤</Text>
                    </TouchableOpacity>
                  ),
                })}
              />
              
              <Stack.Screen 
                name="Profile" 
                component={ProfileScreen}
                options={{ 
                  title: 'Профиль',
                  headerShown: true
                }}
              />
              
              <Stack.Screen 
                name="Settings" 
                component={SettingsScreen}
                options={{ 
                  title: 'Настройки',
                  headerShown: true
                }}
              />
              
              <Stack.Screen 
                name="EmailVerification" 
                component={EmailVerificationScreen}
                options={({ navigation }) => ({ 
                  title: 'Подтверждение Email',
                  headerShown: true,
                  headerRight: () => (
                    <TouchableOpacity 
                      onPress={() => navigation.navigate('Profile')}
                      style={{ marginRight: 15 }}
                    >
                      <Text style={{ fontSize: 24 }}>👤</Text>
                    </TouchableOpacity>
                  ),
                })}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

// Добавляем импорты TouchableOpacity и Text
import { TouchableOpacity, Text } from 'react-native';

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}