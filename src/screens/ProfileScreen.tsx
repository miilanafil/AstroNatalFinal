import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth } from '../config/firebase';
import { getUserProfile, updateUserProfile, UserProfile } from '../services/authService';
import { getCurrentUser } from '../services/authService';
import { colors } from '../config/colors';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCalculations: 0,
    lastCalculation: null as Date | null,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const user = getCurrentUser();
      
      if (!user) {
        navigation.navigate('Auth');
        return;
      }

      const { profile, error } = await getUserProfile(user.uid);
      
      if (error) {
        console.error('Ошибка загрузки профиля:', error);
      } else if (profile) {
        setUserProfile(profile);
        
        // Загрузка статистики (можно добавить реальную статистику из Firestore)
        setStats({
          totalCalculations: Math.floor(Math.random() * 20) + 1, // Временные данные
          lastCalculation: new Date(),
        });
      }
    } catch (error) {
      console.error('Ошибка:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Выход',
      'Вы уверены, что хотите выйти?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Выйти',
          style: 'destructive',
          onPress: async () => {
            try {
              await auth.signOut();
              navigation.navigate('Auth');
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось выйти');
            }
          }
        }
      ]
    );
  };

  const handleEditProfile = () => {
    // Можно добавить экран редактирования
    Alert.alert('Редактирование', 'Функция редактирования профиля в разработке');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Загрузка профиля...</Text>
      </View>
    );
  }

  const user = getCurrentUser();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Хедер профиля */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userProfile?.displayName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          <TouchableOpacity style={styles.editAvatarButton}>
            <Text style={styles.editAvatarText}>✏️</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.userName}>
          {userProfile?.displayName || 'Пользователь'}
        </Text>
        <Text style={styles.userEmail}>
          {user?.email || 'email@example.com'}
        </Text>
      </View>

      {/* Статистика */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Статистика</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalCalculations}</Text>
            <Text style={styles.statLabel}>Расчетов</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {userProfile?.emailVerified ? '✅' : '❌'}
            </Text>
            <Text style={styles.statLabel}>Email</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {new Date().getFullYear() - (userProfile?.createdAt ? new Date(userProfile.createdAt).getFullYear() : new Date().getFullYear())}
            </Text>
            <Text style={styles.statLabel}>Лет с нами</Text>
          </View>
        </View>
      </View>

      {/* Информация о пользователе */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👤 Информация</Text>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Дата регистрации</Text>
          <Text style={styles.infoValue}>
            {userProfile?.createdAt 
              ? new Date(userProfile.createdAt).toLocaleDateString('ru-RU')
              : 'Неизвестно'
            }
          </Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Последний вход</Text>
          <Text style={styles.infoValue}>
            {userProfile?.lastLogin 
              ? new Date(userProfile.lastLogin).toLocaleDateString('ru-RU')
              : 'Недавно'
            }
          </Text>
        </View>

        {userProfile?.birthData && (
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Данные рождения</Text>
            <Text style={styles.infoValue}>
              {userProfile.birthData.city}, {userProfile.birthData.date}
            </Text>
          </View>
        )}
      </View>

      {/* Действия */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚡ Действия</Text>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={handleEditProfile}
        >
          <Text style={styles.actionButtonText}>✏️ Редактировать профиль</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.actionButtonText}>⚙️ Настройки</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.historyButton]}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.actionButtonText}>📚 История расчетов</Text>
        </TouchableOpacity>
      </View>

      {/* Кнопка выхода */}
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutButtonText}>🚪 Выйти из аккаунта</Text>
      </TouchableOpacity>

      {/* Версия приложения */}
      <Text style={styles.versionText}>AstroNatal Chart v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  loadingText: {
    marginTop: 10,
    color: colors.textSecondary,
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.card,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.card,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  editAvatarText: {
    fontSize: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    borderRadius: 10,
    marginHorizontal: 5,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  actionButton: {
    backgroundColor: 'rgba(108, 92, 231, 0.15)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  historyButton: {
    backgroundColor: 'rgba(0, 184, 148, 0.15)',
    borderColor: 'rgba(0, 184, 148, 0.3)',
  },
  actionButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  logoutButton: {
    backgroundColor: 'rgba(231, 76, 60, 0.15)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(231, 76, 60, 0.3)',
  },
  logoutButtonText: {
    color: '#e74c3c',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  versionText: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 20,
  },
});