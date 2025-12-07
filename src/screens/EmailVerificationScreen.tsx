import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Linking
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { 
  resendEmailVerification, 
  checkEmailVerification, 
  getCurrentUser,
  logoutUser 
} from '../services/authService';

export default function EmailVerificationScreen({ navigation }: any) {
  const { isDark, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  const themeColors = {
    background: isDark ? '#0a0a0a' : '#f8f9fa',
    text: isDark ? '#ffffff' : '#2d3436',
    secondaryText: isDark ? '#b2bec3' : '#636e72',
    card: isDark ? '#1a1a1a' : '#ffffff',
    border: isDark ? '#333333' : '#e1e8ed',
  };

  const styles = createStyles(themeColors);

  useEffect(() => {
    const user = getCurrentUser();
    if (user && user.email) {
      setUserEmail(user.email);
    } else {
      navigation.navigate('Auth');
    }
  }, []);

  const handleCheckVerification = async () => {
    setLoading(true);
    const result = await checkEmailVerification();
    setLoading(false);

    if (result.error) {
      if (result.error === 'EMAIL_NOT_VERIFIED') {
        Alert.alert('Еще не подтверждено', 'Пожалуйста, проверьте вашу почту и перейдите по ссылке подтверждения.');
      } else {
        Alert.alert('Ошибка', result.error);
      }
    } else if (result.success) {
      Alert.alert('Успех!', 'Ваш email подтвержден!', [
        {
          text: 'Продолжить',
          onPress: () => navigation.navigate('BirthData')
        }
      ]);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    const result = await resendEmailVerification();
    setResending(false);

    if (result.error) {
      Alert.alert('Ошибка', result.error);
    } else {
      Alert.alert('Отправлено!', 'Новое письмо с подтверждением отправлено на ваш email.');
    }
  };

  const handleOpenEmailApp = () => {
    Linking.openURL('message://').catch(() => {
      Alert.alert('Ошибка', 'Не удалось открыть приложение почты');
    });
  };

  const handleLogout = async () => {
    const result = await logoutUser();
    if (result.error) {
      Alert.alert('Ошибка', result.error);
    } else {
      navigation.navigate('Auth');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📧 Подтверждение Email</Text>
        <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
          <Text style={styles.themeToggleText}>
            {isDark ? '☀️' : '🌙'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>✉️</Text>
        </View>

        <Text style={styles.mainText}>
          Подтвердите ваш email адрес
        </Text>

        <Text style={styles.emailText}>
          {userEmail}
        </Text>

        <Text style={styles.description}>
          Мы отправили письмо с ссылкой для подтверждения на ваш email адрес. 
          Пожалуйста, проверьте вашу почту и перейдите по ссылке в письме чтобы активировать аккаунт.
        </Text>

        <View style={styles.steps}>
          <Text style={styles.stepsTitle}>Что делать:</Text>
          <Text style={styles.step}>1. Откройте вашу почту</Text>
          <Text style={styles.step}>2. Найдите письмо от "AstroNatal Chart"</Text>
          <Text style={styles.step}>3. Нажмите на ссылку подтверждения в письме</Text>
          <Text style={styles.step}>4. Вернитесь в приложение</Text>
        </View>

        <TouchableOpacity 
          style={styles.emailButton}
          onPress={handleOpenEmailApp}
        >
          <Text style={styles.emailButtonText}>📨 Открыть приложение почты</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.checkButton}
          onPress={handleCheckVerification}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkButtonText}>
              🔄 Проверить подтверждение
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.resendButton}
          onPress={handleResendVerification}
          disabled={resending}
        >
          {resending ? (
            <ActivityIndicator color="#6c5ce7" />
          ) : (
            <Text style={styles.resendButtonText}>
              📤 Отправить письмо повторно
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>🚪 Выйти и войти с другим email</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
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
  content: {
    padding: 20,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 20,
  },
  icon: {
    fontSize: 80,
  },
  mainText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  emailText: {
    fontSize: 18,
    color: '#6c5ce7',
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  steps: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
    width: '100%',
  },
  stepsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  step: {
    fontSize: 14,
    color: colors.secondaryText,
    marginBottom: 8,
    paddingLeft: 10,
  },
  emailButton: {
    backgroundColor: '#6c5ce7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    width: '100%',
  },
  emailButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkButton: {
    backgroundColor: '#00b894',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    width: '100%',
  },
  checkButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendButton: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
    borderWidth: 2,
    //kkkk
    borderColor: '#6c5ce7',
  },
  resendButtonText: {
    color: '#6c5ce7',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    padding: 16,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: colors.secondaryText,
    fontSize: 14,
  },
});