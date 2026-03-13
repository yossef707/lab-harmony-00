import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeColor = 'blue' | 'green' | 'purple' | 'teal' | 'rose' | 'amber' | 'indigo' | 'cyan' | 'emerald';
export type AppFont = 'inter' | 'cairo' | 'noto-sans' | 'roboto' | 'poppins' | 'tajawal';
export type AppLanguage = 'en' | 'ar';
export type AppCurrency = 'SDG' | 'USD';
export type FontWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold';
export type FontSize = 'sm' | 'base' | 'lg' | 'xl';

interface ThemeContextType {
  isDark: boolean;
  toggle: () => void;
  themeColor: ThemeColor;
  setThemeColor: (c: ThemeColor) => void;
  font: AppFont;
  setFont: (f: AppFont) => void;
  fontWeight: FontWeight;
  setFontWeight: (w: FontWeight) => void;
  fontSize: FontSize;
  setFontSize: (s: FontSize) => void;
  language: AppLanguage;
  setLanguage: (l: AppLanguage) => void;
  currency: AppCurrency;
  setCurrency: (c: AppCurrency) => void;
  currencyRate: number;
  setCurrencyRate: (r: number) => void;
  t: (en: string, ar: string) => string;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false, toggle: () => {}, themeColor: 'blue', setThemeColor: () => {},
  font: 'inter', setFont: () => {}, fontWeight: 'normal', setFontWeight: () => {},
  fontSize: 'base', setFontSize: () => {},
  language: 'en', setLanguage: () => {},
  currency: 'SDG', setCurrency: () => {}, currencyRate: 1, setCurrencyRate: () => {},
  t: (en) => en,
});

const fontFamilies: Record<AppFont, string> = {
  inter: "'Inter', sans-serif",
  cairo: "'Cairo', sans-serif",
  'noto-sans': "'Noto Sans', sans-serif",
  roboto: "'Roboto', sans-serif",
  poppins: "'Poppins', sans-serif",
  tajawal: "'Tajawal', sans-serif",
};

const fontUrls: Record<AppFont, string> = {
  inter: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
  cairo: 'https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&display=swap',
  'noto-sans': 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@300;400;500;600;700;800&display=swap',
  roboto: 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;600;700;800&display=swap',
  poppins: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap',
  tajawal: 'https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;600;700;800&display=swap',
};

const fontWeightMap: Record<FontWeight, string> = {
  light: '300', normal: '400', medium: '500', semibold: '600', bold: '700',
};
const fontSizeMap: Record<FontSize, string> = {
  sm: '14px', base: '16px', lg: '18px', xl: '20px',
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('lms_theme') === 'dark');
  const [themeColor, setThemeColorState] = useState<ThemeColor>(() => (localStorage.getItem('lms_theme_color') as ThemeColor) || 'blue');
  const [font, setFontState] = useState<AppFont>(() => (localStorage.getItem('lms_font') as AppFont) || 'inter');
  const [fontWeight, setFontWeightState] = useState<FontWeight>(() => (localStorage.getItem('lms_font_weight') as FontWeight) || 'normal');
  const [fontSize, setFontSizeState] = useState<FontSize>(() => (localStorage.getItem('lms_font_size') as FontSize) || 'base');
  const [language, setLanguageState] = useState<AppLanguage>(() => (localStorage.getItem('lms_language') as AppLanguage) || 'en');
  const [currency, setCurrencyState] = useState<AppCurrency>(() => (localStorage.getItem('lms_currency') as AppCurrency) || 'SDG');
  const [currencyRate, setCurrencyRateState] = useState(() => Number(localStorage.getItem('lms_currency_rate')) || 1);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('lms_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeColor);
    localStorage.setItem('lms_theme_color', themeColor);
  }, [themeColor]);

  useEffect(() => {
    const id = `font-link-${font}`;
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = fontUrls[font];
      document.head.appendChild(link);
    }
    document.documentElement.style.setProperty('--font-body', fontFamilies[font]);
    document.body.style.fontFamily = fontFamilies[font];
    localStorage.setItem('lms_font', font);
  }, [font]);

  useEffect(() => {
    document.body.style.fontWeight = fontWeightMap[fontWeight];
    localStorage.setItem('lms_font_weight', fontWeight);
  }, [fontWeight]);

  useEffect(() => {
    document.documentElement.style.fontSize = fontSizeMap[fontSize];
    localStorage.setItem('lms_font_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem('lms_language', language);
  }, [language]);

  useEffect(() => { localStorage.setItem('lms_currency', currency); }, [currency]);
  useEffect(() => { localStorage.setItem('lms_currency_rate', String(currencyRate)); }, [currencyRate]);

  const t = (en: string, ar: string) => language === 'ar' ? ar : en;

  return (
    <ThemeContext.Provider value={{
      isDark, toggle: () => setIsDark(p => !p),
      themeColor, setThemeColor: (c: ThemeColor) => setThemeColorState(c),
      font, setFont: (f: AppFont) => setFontState(f),
      fontWeight, setFontWeight: (w: FontWeight) => setFontWeightState(w),
      fontSize, setFontSize: (s: FontSize) => setFontSizeState(s),
      language, setLanguage: (l: AppLanguage) => setLanguageState(l),
      currency, setCurrency: (c: AppCurrency) => setCurrencyState(c),
      currencyRate, setCurrencyRate: (r: number) => setCurrencyRateState(r),
      t,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
