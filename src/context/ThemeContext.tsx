import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

type Theme = 'dark'; // Только темная тема

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  colors: {
    primary: string;
    primaryLight: string;
    primaryDark: string;
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Только космическая темная цветовая палитра
const darkColors = {
  primary: '#6c5ce7',
  primaryLight: '#a29bfe',
  primaryDark: '#5649c0',
  background: 'transparent',
  card: 'rgba(26, 26, 46, 0.95)',
  text: '#ffffff',
  textSecondary: '#b2bec3',
  border: '#404040',
  success: '#00b894',
  warning: '#fdcb6e',
  error: '#e74c3c',
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme] = useState<Theme>('dark'); // Всегда темная тема

  const isDark = theme === 'dark';
  const colors = darkColors; // Всегда используем темные цвета

  return (
    <ThemeContext.Provider value={{ theme, isDark, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};