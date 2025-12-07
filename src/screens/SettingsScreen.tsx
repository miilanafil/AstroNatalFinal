import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Linking,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../config/colors';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: true, // Всегда true для космической темы
    soundEffects: true,
    autoSave: true,
    showAspects: true,
    detailedPlanets: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClearCache = () => {
    Alert.alert(
      'Очистить кэш',
      'Это действие очистит все временные данные приложения. Продолжить?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Очистить',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Успех', 'Кэш очищен');
          }
        }
      ]
    );
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@astronatal.com?subject=Помощь с приложением AstroNatal');
  };

  const handleRateApp = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('https://apps.apple.com/app/idYOUR_APP_ID');
    } else {
      Linking.openURL('market://details?id=com.astronatal.chart');
    }
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://astronatal.com/privacy');
  };

  const handleTermsOfUse = () => {
    Linking.openURL('https://astronatal.com/terms');
  };

  const SettingItem = ({ 
    title, 
    description, 
    icon, 
    type = 'toggle',
    value,
    onToggle,
    onPress
  }: any) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={type === 'toggle' ? undefined : onPress}
      activeOpacity={type === 'toggle' ? 1 : 0.7}
    >
      <View style={styles.settingLeft}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingTitle}>{title}</Text>
          {description && (
            <Text style={styles.settingDescription}>{description}</Text>
          )}
        </View>
      </View>
      
      {type === 'toggle' ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: '#767577', true: colors.primary }}
          thumbColor={value ? '#fff' : '#f4f3f4'}
        />
      ) : (
        <Text style={styles.settingArrow}>›</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Настройки уведомлений */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Уведомления</Text>
        
        <SettingItem
          title="Push-уведомления"
          description="Получать уведомления о новых функциях"
          icon="📱"
          type="toggle"
          value={settings.notifications}
          onToggle={() => toggleSetting('notifications')}
        />
        
        <SettingItem
          title="Астрологические события"
          description="Уведомления о важных аспектах"
          icon="🌠"
          type="toggle"
          value={settings.showAspects}
          onToggle={() => toggleSetting('showAspects')}
        />
        
        <SettingItem
          title="Звуковые эффекты"
          description="Звуки при взаимодействии"
          icon="🎵"
          type="toggle"
          value={settings.soundEffects}
          onToggle={() => toggleSetting('soundEffects')}
        />
      </View>

      {/* Настройки приложения */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Приложение</Text>
        
        <SettingItem
          title="Автосохранение"
          description="Автоматически сохранять расчеты"
          icon="💾"
          type="toggle"
          value={settings.autoSave}
          onToggle={() => toggleSetting('autoSave')}
        />
        
        <SettingItem
          title="Подробные планеты"
          description="Показывать детальную информацию о планетах"
          icon="🪐"
          type="toggle"
          value={settings.detailedPlanets}
          onToggle={() => toggleSetting('detailedPlanets')}
        />
        
        <SettingItem
          title="Очистить кэш"
          description="Удалить временные данные"
          icon="🧹"
          type="action"
          onPress={handleClearCache}
        />
      </View>

      {/* Помощь и поддержка */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>❓ Помощь</Text>
        
        <SettingItem
          title="Связаться с поддержкой"
          description="Есть вопросы или проблемы?"
          icon="📧"
          type="action"
          onPress={handleContactSupport}
        />
        
        <SettingItem
          title="Оценить приложение"
          description="Помогите нам стать лучше"
          icon="⭐"
          type="action"
          onPress={handleRateApp}
        />
        
        <SettingItem
          title="Частые вопросы"
          description="Ответы на популярные вопросы"
          icon="❓"
          type="action"
          onPress={() => Alert.alert('FAQ', 'Раздел в разработке')}
        />
      </View>

      {/* Правовая информация */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚖️ Правовая информация</Text>
        
        <SettingItem
          title="Политика конфиденциальности"
          icon="🔒"
          type="action"
          onPress={handlePrivacyPolicy}
        />
        
        <SettingItem
          title="Условия использования"
          icon="📜"
          type="action"
          onPress={handleTermsOfUse}
        />
        
        <SettingItem
          title="Лицензии"
          icon="📄"
          type="action"
          onPress={() => Alert.alert('Лицензии', 'Используемые библиотеки в разработке')}
        />
      </View>

      {/* О приложении */}
      <View style={[styles.section, styles.aboutSection]}>
        <Text style={styles.sectionTitle}>ℹ️ О приложении</Text>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Версия</Text>
          <Text style={styles.aboutValue}>1.0.0</Text>
        </View>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Сборка</Text>
          <Text style={styles.aboutValue}>2024.01.001</Text>
        </View>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Разработчик</Text>
          <Text style={styles.aboutValue}>AstroNatal Team</Text>
        </View>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Веб-сайт</Text>
          <TouchableOpacity onPress={() => Linking.openURL('https://astronatal.com')}>
            <Text style={[styles.aboutValue, styles.link]}>astronatal.com</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Копирайт */}
      <Text style={styles.copyright}>
        © 2024 AstroNatal Chart. Все права защищены.
      </Text>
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
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 15,
    width: 30,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  settingArrow: {
    fontSize: 24,
    color: colors.textSecondary,
    marginLeft: 10,
  },
  aboutSection: {
    marginBottom: 30,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  aboutLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  aboutValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  link: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  copyright: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
});