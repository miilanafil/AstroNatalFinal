import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  User,
  applyActionCode,
  checkActionCode,
  verifyBeforeUpdateEmail
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { firestore } from '../config/firebase';

export interface UserProfile {
  displayName: string;
  email: string;
  createdAt: Date;
  lastLogin: Date;
  emailVerified: boolean;
  birthData?: {
    date: string;
    city: string;
  };
}

// Интерфейсы для типизации результатов
export interface ValidationResult {
  isValid: boolean;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: { [key: string]: string };
}

export interface AuthResult {
  user: User | null;
  error: string | null;
  validationErrors: { [key: string]: string } | null;
  message?: string;
}

export interface PasswordResetResult {
  error: string | null;
  message?: string;
}

export interface EmailVerificationResult {
  error: string | null;
  message?: string;
  success?: boolean;
}

// Валидация email
export const validateEmail = (email: string): ValidationResult => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email) {
    return { isValid: false, message: 'Email обязателен' };
  }
  
  if (!emailRegex.test(email)) {
    return { isValid: false, message: 'Введите корректный email адрес' };
  }
  
  return { isValid: true, message: '' };
};

// Валидация пароля - ЗАПРЕТ пробелов
export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, message: 'Пароль обязателен' };
  }
  
  if (password.length < 6) {
    return { isValid: false, message: 'Пароль должен содержать минимум 6 символов' };
  }
  
  if (/\s/.test(password)) {
    return { isValid: false, message: 'Пароль не должен содержать пробелы' };
  }
  
  return { isValid: true, message: '' };
};

// Валидация имени пользователя
export const validateDisplayName = (displayName: string): ValidationResult => {
  if (!displayName) {
    return { isValid: false, message: 'Имя обязательно' };
  }
  
  if (displayName.length < 2) {
    return { isValid: false, message: 'Имя должно содержать минимум 2 символа' };
  }
  
  const nameRegex = /^[a-zA-Zа-яА-ЯёЁ\s\-]+$/;
  if (!nameRegex.test(displayName)) {
    return { isValid: false, message: 'Имя может содержать только буквы, пробелы и дефисы' };
  }
  
  return { isValid: true, message: '' };
};

// Полная валидация формы регистрации
export const validateRegistrationForm = (
  email: string, 
  password: string, 
  displayName: string,
  confirmPassword?: string
): FormValidationResult => {
  const errors: { [key: string]: string } = {};
  
  const emailValidation = validateEmail(email);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.message;
  }
  
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.message;
  }
  
  if (confirmPassword && password !== confirmPassword) {
    errors.confirmPassword = 'Пароли не совпадают';
  }
  
  const nameValidation = validateDisplayName(displayName);
  if (!nameValidation.isValid) {
    errors.displayName = nameValidation.message;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Валидация формы входа
export const validateLoginForm = (email: string, password: string): FormValidationResult => {
  const errors: { [key: string]: string } = {};
  
  const emailValidation = validateEmail(email);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.message;
  }
  
  if (!password) {
    errors.password = 'Пароль обязателен';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Улучшенная отправка email верификации
export const sendEmailVerificationWithSettings = async (user: User): Promise<EmailVerificationResult> => {
  try {
    console.log('🔄 Отправка email верификации для:', user.email);
    
    // Для React Native используем базовую отправку
    await sendEmailVerification(user);
    
    console.log('✅ Email верификации отправлен на:', user.email);
    return { 
      error: null, 
      success: true,
      message: 'Письмо с подтверждением отправлено на ваш email. Проверьте папку "Входящие" и "Спам".' 
    };
  } catch (error: any) {
    console.error('❌ Ошибка отправки email верификации:', error);
    
    // Детальная обработка ошибок
    let errorMessage = 'Не удалось отправить письмо подтверждения';
    
    switch (error.code) {
      case 'auth/too-many-requests':
        errorMessage = 'Слишком много запросов. Попробуйте позже.';
        break;
      case 'auth/user-not-found':
        errorMessage = 'Пользователь не найден.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Неверный формат email.';
        break;
      default:
        errorMessage = `Ошибка: ${error.message}`;
    }
    
    return { error: errorMessage };
  }
};

export const registerUser = async (email: string, password: string, displayName: string): Promise<AuthResult> => {
  try {
    const validation = validateRegistrationForm(email, password, displayName);
    if (!validation.isValid) {
      return { 
        user: null, 
        error: 'Ошибка валидации', 
        validationErrors: validation.errors 
      };
    }

    console.log('🔄 Начало регистрации для:', email);
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log('✅ Пользователь создан:', user.uid);
    
    // Обновляем профиль
    await updateProfile(user, { displayName });
    console.log('✅ Профиль обновлен');
    
    // Отправляем верификацию
    console.log('🔄 Отправка email верификации...');
    const verificationResult = await sendEmailVerificationWithSettings(user);
    
    if (verificationResult.error) {
      console.error('❌ Ошибка отправки верификации:', verificationResult.error);
      // Но продолжаем, так как пользователь уже создан
    }
    
    // Создаем документ пользователя в Firestore
    const userProfile: UserProfile = {
      displayName,
      email,
      createdAt: new Date(),
      lastLogin: new Date(),
      emailVerified: false
    };
    
    await setDoc(doc(firestore, 'users', user.uid), userProfile);
    console.log('✅ Профиль сохранен в Firestore');
    
    return { 
      user, 
      error: null, 
      validationErrors: null,
      message: verificationResult.error 
        ? 'Регистрация успешна, но не удалось отправить письмо подтверждения. Вы можете запросить его позже.' 
        : 'Регистрация успешна! Проверьте вашу почту для подтверждения email.' 
    };
  } catch (error: any) {
    console.error('❌ Ошибка регистрации:', error);
    return { 
      user: null, 
      error: getAuthErrorMessage(error.code),
      validationErrors: null 
    };
  }
};

export const loginUser = async (email: string, password: string): Promise<AuthResult> => {
  try {
    const validation = validateLoginForm(email, password);
    if (!validation.isValid) {
      return { 
        user: null, 
        error: 'Ошибка валидации', 
        validationErrors: validation.errors 
      };
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // ВРЕМЕННО: закомментируйте проверку верификации для тестирования
    // if (!user.emailVerified) {
    //   await sendEmailVerification(user);
    //   return {
    //     user: null,
    //     error: 'EMAIL_NOT_VERIFIED',
    //     validationErrors: null,
    //     message: 'Ваш email не подтвержден. Мы отправили новое письмо с подтверждением. Пожалуйста, проверьте вашу почту.'
    //   };
    // }

    // Обновляем время последнего входа
    await updateDoc(doc(firestore, 'users', user.uid), {
      lastLogin: new Date(),
      emailVerified: true // Временно устанавливаем как verified
    });
    
    return { user, error: null, validationErrors: null };
  } catch (error: any) {
    console.error('Ошибка входа:', error);
    return { 
      user: null, 
      error: getAuthErrorMessage(error.code),
      validationErrors: null 
    };
  }
};

export const logoutUser = async (): Promise<{ error: string | null }> => {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
};

export const resetPassword = async (email: string): Promise<PasswordResetResult> => {
  try {
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      return { error: emailValidation.message };
    }

    await sendPasswordResetEmail(auth, email);
    return { 
      error: null, 
      message: 'Инструкции по сбросу пароля отправлены на ваш email' 
    };
  } catch (error: any) {
    return { error: getAuthErrorMessage(error.code) };
  }
};

// ОТПРАВИТЬ ПОВТОРНО ПОДТВЕРЖДЕНИЕ EMAIL
export const resendEmailVerification = async (): Promise<EmailVerificationResult> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { error: 'Пользователь не авторизован' };
    }

    if (user.emailVerified) {
      return { error: 'Email уже подтвержден' };
    }

    const result = await sendEmailVerificationWithSettings(user);
    return result;
  } catch (error: any) {
    return { error: getAuthErrorMessage(error.code) };
  }
};

// ПРОВЕРИТЬ СТАТУС ПОДТВЕРЖДЕНИЯ EMAIL
export const checkEmailVerification = async (): Promise<EmailVerificationResult> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { error: 'Пользователь не авторизован' };
    }

    // Обновляем данные пользователя чтобы получить актуальный статус
    await user.reload();
    
    if (user.emailVerified) {
      // Обновляем в Firestore
      await updateDoc(doc(firestore, 'users', user.uid), {
        emailVerified: true
      });
      
      return { 
        error: null, 
        success: true,
        message: 'Email успешно подтвержден!' 
      };
    } else {
      return { 
        error: 'EMAIL_NOT_VERIFIED',
        success: false,
        message: 'Email еще не подтвержден' 
      };
    }
  } catch (error: any) {
    return { error: error.message };
  }
};

// ОБРАБОТАТЬ ССЫЛКУ ПОДТВЕРЖДЕНИЯ EMAIL
export const verifyEmailAction = async (actionCode: string): Promise<EmailVerificationResult> => {
  try {
    // Проверяем код действия
    const info = await checkActionCode(auth, actionCode);
    
    // Применяем код
    await applyActionCode(auth, actionCode);
    
    return { 
      error: null, 
      success: true,
      message: 'Email успешно подтвержден! Теперь вы можете войти в аккаунт.' 
    };
  } catch (error: any) {
    return { error: getAuthErrorMessage(error.code) };
  }
};

export const updateUserProfile = async (updates: Partial<UserProfile>): Promise<{ error: string | null }> => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('Пользователь не авторизован');
    
    await updateDoc(doc(firestore, 'users', user.uid), updates);
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
};

export const getUserProfile = async (userId: string): Promise<{ profile: UserProfile | null; error: string | null }> => {
  try {
    const docRef = doc(firestore, 'users', userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { profile: docSnap.data() as UserProfile, error: null };
    } else {
      return { profile: null, error: 'Профиль не найден' };
    }
  } catch (error: any) {
    return { profile: null, error: error.message };
  }
};

// Получить текущего пользователя
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

// Вспомогательная функция для перевода ошибок
const getAuthErrorMessage = (errorCode: string): string => {
  const errorMessages: { [key: string]: string } = {
    'auth/email-already-in-use': 'Этот email уже используется',
    'auth/invalid-email': 'Неверный формат email',
    'auth/weak-password': 'Пароль должен содержать минимум 6 символов',
    'auth/user-not-found': 'Пользователь с таким email не найден',
    'auth/wrong-password': 'Неверный пароль',
    'auth/too-many-requests': 'Слишком много попыток. Попробуйте позже',
    'auth/network-request-failed': 'Ошибка сети. Проверьте подключение',
    'auth/user-disabled': 'Аккаунт заблокирован',
    'auth/operation-not-allowed': 'Операция не разрешена',
    'auth/requires-recent-login': 'Требуется повторный вход',
    'auth/expired-action-code': 'Срок действия кода истек',
    'auth/invalid-action-code': 'Недействительный код',
    'auth/account-exists-with-different-credential': 'Аккаунт уже существует с другими данными',
    'EMAIL_NOT_VERIFIED': 'Email не подтвержден'
  };
  
  return errorMessages[errorCode] || 'Произошла ошибка. Попробуйте снова';
};