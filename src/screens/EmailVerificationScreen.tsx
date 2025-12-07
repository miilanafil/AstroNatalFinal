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
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  const styles = createStyles(colors);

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
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.profileButtonText}>👤</Text>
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
            <ActivityIndicator color={colors.primary} />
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
    backgroundColor: 'transparent',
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
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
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
    color: colors.textSecondary,
    marginBottom: 8,
    paddingLeft: 10,
  },
  emailButton: {
    backgroundColor: colors.primary,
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
    backgroundColor: colors.success,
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
    borderColor: colors.primary,
  },
  resendButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    padding: 16,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});