// Tema e tamanho da fonte escolhidos em "Configurações" no drop-up de
// perfil (no PHP eram as classes dark-theme e large-font do <html>).
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME_KEY, FONT_SIZE_KEY } from '../storage/storageKeys';

// Paleta: o roxo da marca do sistema PHP (#6f42c1) com tons suaves.
const CLARO = {
  purple: '#6f42c1',
  purpleDark: '#5a32a3',
  purpleLight: '#EFE9FB',
  purpleSoft: '#F7F3FE',
  primary: '#6f42c1',
  background: '#F5F3FA',
  backgroundAlt: '#F0EDF7',
  card: '#FFFFFF',
  text: '#1F1B2D',
  textSecondary: '#5E5A72',
  textMuted: '#8A869C',
  border: '#E6E1F0',
  borderLight: '#EFEBF6',
  field: '#F8F6FC',
  submit: '#6f42c1',
  success: '#16A34A',
  successLight: '#DCFCE7',
  successBg: '#DCFCE7',
  successText: '#166534',
  danger: '#E11D48',
  dangerLight: '#FFE4E6',
  dangerBg: '#FFE4E6',
  dangerText: '#9F1239',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  info: '#0284C7',
  infoLight: '#E0F2FE',
  secondaryBtn: '#EDEAF4',
  secondaryText: '#3F3B52',
  green: '#16A34A',
  blue: '#0284C7',
  dot: '#E2DDEE',
  dotActive: '#6f42c1',
  darkBlue: '#1F1B2D',
  muted2: '#6B6880',
  overlay: 'rgba(20, 12, 40, 0.45)',
  shadow: '#2A1460',
  header: '#6f42c1',
  headerText: '#FFFFFF',
  tabBar: '#FFFFFF',
};

const ESCURO = {
  ...CLARO,
  purpleLight: '#2B2245',
  purpleSoft: '#211A36',
  background: '#0F0B1A',
  backgroundAlt: '#171225',
  card: '#1A1529',
  text: '#ECE9F5',
  textSecondary: '#BDB7D1',
  textMuted: '#8D88A3',
  border: '#2D2642',
  borderLight: '#2A2340',
  field: '#221C34',
  successLight: '#123524',
  successBg: '#123524',
  successText: '#86EFAC',
  dangerLight: '#3B1220',
  dangerBg: '#3B1220',
  dangerText: '#FDA4AF',
  warningLight: '#3A2A0A',
  infoLight: '#0B2A3D',
  secondaryBtn: '#2B2540',
  secondaryText: '#ECE9F5',
  dot: '#3A3352',
  dotActive: '#A78BFA',
  darkBlue: '#ECE9F5',
  muted2: '#BDB7D1',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
  header: '#2A1C4D',
  tabBar: '#1A1529',
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [tema, setTemaState] = useState('light');
  const [fonte, setFonteState] = useState('normal');

  useEffect(() => {
    (async () => {
      try {
        const [t, f] = await Promise.all([
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(FONT_SIZE_KEY),
        ]);
        if (t === 'dark') setTemaState('dark');
        if (f === 'large') setFonteState('large');
      } catch (e) {
        // usa o padrão
      }
    })();
  }, []);

  const valor = useMemo(() => {
    const escala = fonte === 'large' ? 1.15 : 1;
    return {
      tema,
      fonte,
      colors: tema === 'dark' ? ESCURO : CLARO,
      fs: (tamanho) => Math.round(tamanho * escala),
      setTema: (novo) => {
        setTemaState(novo);
        AsyncStorage.setItem(THEME_KEY, novo).catch(() => {});
      },
      setFonte: (nova) => {
        setFonteState(nova);
        AsyncStorage.setItem(FONT_SIZE_KEY, nova).catch(() => {});
      },
    };
  }, [tema, fonte]);

  return <ThemeContext.Provider value={valor}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// const styles = useThemedStyles((t) => ({ ... }))
export const useThemedStyles = (fabrica) => {
  const theme = useTheme();
  return useMemo(() => StyleSheet.create(fabrica(theme)), [theme, fabrica]);
};
