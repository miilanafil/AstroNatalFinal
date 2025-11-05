import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  StyleSheet, 
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated
} from 'react-native';
import { 
  registerUser, 
  loginUser,
  validateRegistrationForm,
  validateLoginForm,
  resetPassword,
  AuthResult,
  PasswordResetResult
} from '../services/authService';

// Фиксированные цвета для космической темы
const colors = {
  primary: '#6c5ce7',
  primaryLight: '#a29bfe',
  background: 'transparent',
  card: 'rgba(26, 26, 46, 0.95)',
  text: '#ffffff',
  textSecondary: '#b2bec3',
  border: '#404040',
  error: '#e74c3c',
};

export default function AuthScreen({ navigation }: any) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // Валидация при изменении полей
  useEffect(() => {
    if (isLogin) {
      const validation = validateLoginForm(formData.email, formData.password);
      setErrors(validation.errors);
    } else {
      const validation = validateRegistrationForm(
        formData.email, 
        formData.password, 
        formData.displayName,
        formData.confirmPassword
      );
      setErrors(validation.errors);
    }
  }, [formData, isLogin]);

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;
    
    if (field === 'email') {
      processedValue = value.replace(/\s/g, '');
    } else if (field === 'password' || field === 'confirmPassword') {
      processedValue = value.replace(/\s/g, '');
    } else if (field === 'displayName') {
      processedValue = value.replace(/\s+/g, ' ').trimStart();
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleInputBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    
    if (formData[field as keyof typeof formData]) {
      const trimmedValue = formData[field as keyof typeof formData].trim();
      setFormData(prev => ({ ...prev, [field]: trimmedValue }));
    }
  };

  const isFormValid = (): boolean => {
    if (isLogin) {
      const validation = validateLoginForm(formData.email, formData.password);
      return validation.isValid;
    } else {
      const validation = validateRegistrationForm(
        formData.email, 
        formData.password, 
        formData.displayName,
        formData.confirmPassword
      );
      return validation.isValid;
    }
  };

  const handleAuth = async () => {
    setTouched({
      email: true,
      password: true,
      displayName: true,
      confirmPassword: true
    });

    if (!isFormValid()) {
      Alert.alert('Ошибка', 'Пожалуйста, исправьте ошибки в форме');
      return;
    }

    setLoading(true);

    try {
      let result: AuthResult;
      
      if (isLogin) {
        result = await loginUser(formData.email, formData.password);
      } else {
        result = await registerUser(formData.email, formData.password, formData.displayName);
      }

      if (result.error) {
        if (result.error === 'EMAIL_NOT_VERIFIED') {
          Alert.alert(
            'Email не подтвержден', 
            result.message || 'Пожалуйста, подтвердите ваш email перед входом.',
            [
              {
                text: 'Перейти к подтверждению',
                onPress: () => {
                  navigation.navigate('EmailVerification');
                }
              },
              {
                text: 'OK',
                style: 'default'
              }
            ]
          );
          return;
        }
        
        if (result.validationErrors) {
          setErrors(result.validationErrors);
        } else {
          Alert.alert('Ошибка', result.error);
        }
      } else {
        const successMessage = result.message || (isLogin ? 'Вход выполнен!' : 'Регистрация успешна!');
        
        if (result.message && !isLogin) {
          Alert.alert('Успех!', successMessage, [
            {
              text: 'Перейти к подтверждению',
              onPress: () => {
                navigation.navigate('EmailVerification');
              }
            },
            {
              text: 'Продолжить',
              onPress: () => {
                navigation.navigate('BirthData');
              }
            }
          ]);
        } else {
          Alert.alert('Успех!', successMessage);
          navigation.navigate('BirthData');
        }
      }
    } catch (error) {
      console.error('Auth error:', error);
      Alert.alert('Ошибка', 'Что-то пошло не так. Попробуйте снова.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      Alert.alert('Введите email', 'Пожалуйста, введите ваш email для сброса пароля');
      return;
    }

    setLoading(true);
    const result: PasswordResetResult = await resetPassword(formData.email);
    setLoading(false);

    if (result.error) {
      Alert.alert('Ошибка', result.error);
    } else {
      const successMessage = result.message || 'Инструкции по сбросу пароля отправлены на ваш email';
      Alert.alert('Успех!', successMessage);
    }
  };

  const getInputStyle = (field: string) => {
    if (errors[field] && touched[field]) {
      return [styles.input, styles.inputError];
    }
    return styles.input;
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Хедер */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>
                  {isLogin ? '🌌 Добро пожаловать' : '✨ Создать аккаунт'}
                </Text>
                <Text style={styles.subtitle}>
                  {isLogin ? 'Войдите в свою космическую карту' : 'Начните ваше астрологическое путешествие'}
                </Text>
              </View>
            </View>

            {/* Форма */}
            <View style={styles.form}>
              {!isLogin && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Имя</Text>
                  <TextInput
                    style={getInputStyle('displayName')}
                    placeholder="Ваше имя"
                    placeholderTextColor={colors.textSecondary}
                    value={formData.displayName}
                    onChangeText={(text) => handleInputChange('displayName', text)}
                    onBlur={() => handleInputBlur('displayName')}
                    autoCapitalize="words"
                  />
                  {errors.displayName && touched.displayName && (
                    <Text style={styles.errorText}>{errors.displayName}</Text>
                  )}
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={getInputStyle('email')}
                  placeholder="your@email.com"
                  placeholderTextColor={colors.textSecondary}
                  value={formData.email}
                  onChangeText={(text) => handleInputChange('email', text)}
                  onBlur={() => handleInputBlur('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {errors.email && touched.email && (
                  <Text style={styles.errorText}>{errors.email}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Пароль</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[getInputStyle('password'), styles.passwordInput]}
                    placeholder="Ваш пароль"
                    placeholderTextColor={colors.textSecondary}
                    value={formData.password}
                    onChangeText={(text) => handleInputChange('password', text)}
                    onBlur={() => handleInputBlur('password')}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity 
                    style={styles.eyeButton}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Text style={styles.eyeButtonText}>
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </Text>
                  </TouchableOpacity>
                </View>
                {errors.password && touched.password && (
                  <Text style={styles.errorText}>{errors.password}</Text>
                )}
              </View>

              {!isLogin && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Подтверждение пароля</Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[getInputStyle('confirmPassword'), styles.passwordInput]}
                      placeholder="Повторите пароль"
                      placeholderTextColor={colors.textSecondary}
                      value={formData.confirmPassword}
                      onChangeText={(text) => handleInputChange('confirmPassword', text)}
                      onBlur={() => handleInputBlur('confirmPassword')}
                      secureTextEntry={!showConfirmPassword}
                    />
                    <TouchableOpacity 
                      style={styles.eyeButton}
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      <Text style={styles.eyeButtonText}>
                        {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {errors.confirmPassword && touched.confirmPassword && (
                    <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                  )}
                </View>
              )}

              {isLogin && (
                <TouchableOpacity 
                  style={styles.forgotPassword}
                  onPress={handleForgotPassword}
                >
                  <Text style={styles.forgotPasswordText}>Забыли пароль?</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity 
                style={[
                  styles.authButton, 
                  (!isFormValid() || loading) && styles.authButtonDisabled
                ]} 
                onPress={handleAuth}
                disabled={!isFormValid() || loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.authButtonText}>
                    {isLogin ? 'Войти в систему' : 'Создать аккаунт'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.switchButton}
                onPress={() => {
                  setIsLogin(!isLogin);
                  setErrors({});
                  setTouched({});
                  if (isLogin) {
                    setFormData(prev => ({ ...prev, confirmPassword: '' }));
                  }
                }}
              >
                <Text style={styles.switchButtonText}>
                  {isLogin ? 'Нет аккаунта? Создать' : 'Есть аккаунт? Войти'}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 24,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    height: 56,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: colors.text,
    fontWeight: '500',
  },
  inputError: {
    borderColor: colors.error,
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 60,
  },
  eyeButton: {
    position: 'absolute',
    right: 20,
    top: 16,
    padding: 4,
  },
  eyeButtonText: {
    fontSize: 20,
    opacity: 0.7,
    color: colors.text,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
  },
  forgotPasswordText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  authButton: {
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  authButtonDisabled: {
    backgroundColor: colors.primaryLight,
    shadowOpacity: 0.1,
  },
  authButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  switchButton: {
    padding: 16,
    alignItems: 'center',
  },
  switchButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});