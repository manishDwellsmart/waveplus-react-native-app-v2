import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import getEnvVars from '../config/env';

const themeColor = getEnvVars().THEMECOLOR;

const lightTheme = {
    // Backgrounds
    background: '#FAFAFA',
    cardBackground: '#FFFFFF',
    modalBackground: '#FFFFFF',
    inputBackground: '#F8F8F8',
    inputTextBackground: '#F8F8F8',
    paybackground: '#D1D5DB',
    totalAmountbackground: '#e8f5e9',

    // Text colors
    primaryText: '#1A1A1A',
    secondaryText: '#8E8E8E',
    tertiaryText: '#B0B0B0',
    invertedText: '#FFFFFF',
    totalAmounttext: '#2e7d32',

    // UI elements
    border: '#E5E5E5',
    divider: '#F0F0F0',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.6)',

    // Status bar
    statusBarStyle: 'dark-content' as 'dark-content' | 'light-content',
    statusBarBackground: '#FAFAFA',

    // Theme color
    themeColor: themeColor,
    themeColorLight: `${themeColor}15`,
    themeColorMedium: `${themeColor}40`,

    // Semantic colors
    success: '#4CAF50',
    successLight: '#4CAF5015',
    error: '#ff3a30af',
    errorLight: '#FF3B3015',
    warning: '#FF9500',
    info: '#007AFF',

    // Specific UI elements
    notificationBadge: '#FF3B30',
    loadingOverlay: 'rgba(0, 0, 0, 0.4)',

    // Chart colors
    chartPrimary: themeColor,
    chartSecondary: '#FF6B6B',
    chartTertiary: '#4CAF50',
    chartBackground: '#FFFFFF',
    chartGrid: '#E5E5E5',
};

const darkTheme = {
    // Backgrounds
    background: '#121212',
    cardBackground: '#1E1E1E',
    modalBackground: '#2C2C2C',
    inputBackground: '#2C2C2C',
    inputTextBackground: '#444040ac',
    // errorbackground: '#dc0d0d31',
    paybackground: '#7a7a7ab0',
    totalAmountbackground: '#233523b0',


    // Text colors
    primaryText: '#FFFFFF',
    secondaryText: '#B0B0B0',
    tertiaryText: '#8E8E8E',
    invertedText: '#1A1A1A',
    totalAmounttext: '#52a759ff',

    // UI elements
    border: '#2C2C2C',
    divider: '#3C3C3C',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.8)',

    // Status bar
    statusBarStyle: 'light-content' as 'dark-content' | 'light-content',
    statusBarBackground: '#121212',

    // Theme color (slightly adjusted for dark mode)
    themeColor: themeColor,
    themeColorLight: `${themeColor}25`,
    themeColorMedium: `${themeColor}50`,

    // Semantic colors
    success: '#4CAF50',
    successLight: '#4CAF5025',
    error: '#FF453A',
    errorLight: '#FF453A25',
    warning: '#FF9F0A',
    info: '#0A84FF',

    // Specific UI elements
    notificationBadge: '#FF453A',
    loadingOverlay: 'rgba(0, 0, 0, 0.7)',

    // Chart colors
    chartPrimary: themeColor,
    chartSecondary: '#FF6B6B',
    chartTertiary: '#4CAF50',
    chartBackground: '#1E1E1E',
    chartGrid: '#2C2C2C',
};

export type Theme = typeof lightTheme;

interface ThemeContextType {
    theme: Theme;
    isDark: boolean;
    toggleTheme: () => void;
    themeMode: 'light' | 'dark' | 'auto';
    setThemeMode: (mode: 'light' | 'dark' | 'auto') => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
    children: ReactNode;
}

const THEME_STORAGE_KEY = '@theme_mode';

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [themeMode, setThemeModeState] = useState<'light' | 'dark' | 'auto'>('auto');

    useEffect(() => {
        const loadThemePreference = async () => {
            try {
                const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
                if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'auto')) {
                    setThemeModeState(savedTheme);
                }
            } catch (error) {
                console.error('Error loading theme preference:', error);
            }
        };
        loadThemePreference();
    }, []);

    const isDark = themeMode === 'auto' ? systemColorScheme === 'dark' : themeMode === 'dark';

    const theme = isDark ? darkTheme : lightTheme;

    const setThemeMode = async (mode: 'light' | 'dark' | 'auto') => {
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
            setThemeModeState(mode);
        } catch (error) {
            console.error('Error saving theme preference:', error);
        }
    };

    const toggleTheme = () => {
        const newMode = isDark ? 'light' : 'dark';
        setThemeMode(newMode);
    };

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme, themeMode, setThemeMode }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
