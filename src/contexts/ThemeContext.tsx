import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeColor = 'blue' | 'green' | 'purple' | 'teal' | 'rose' | 'amber';

interface ThemeContextType {
  isDark: boolean;
  toggle: () => void;
  themeColor: ThemeColor;
  setThemeColor: (c: ThemeColor) => void;
}

const ThemeContext = createContext<ThemeContextType>({ isDark: false, toggle: () => {}, themeColor: 'blue', setThemeColor: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('lms_theme') === 'dark');
  const [themeColor, setThemeColorState] = useState<ThemeColor>(() => (localStorage.getItem('lms_theme_color') as ThemeColor) || 'blue');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('lms_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeColor);
    localStorage.setItem('lms_theme_color', themeColor);
  }, [themeColor]);

  const setThemeColor = (c: ThemeColor) => setThemeColorState(c);

  return (
    <ThemeContext.Provider value={{ isDark, toggle: () => setIsDark(p => !p), themeColor, setThemeColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
