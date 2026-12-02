// Arquivo que define o tema do app

import { MD3LightTheme } from 'react-native-paper';

// Paleta oficial do Stocker (mesma do web)
export const coresStocker = {
  primaria: '#593c33',
  primariaEscura: '#260808',
  primariaMedia: '#694d44',
  fundoClaro: '#ebd6c3',
  creme: '#ffead9',
  chipInativo: '#dfb99b',
  borda: 'rgba(38, 8, 8, 0.16)',
  textoSecundario: '#4b362d',
  entrada: '#2e6f40',
  entradaFundo: '#dff3e4',
  saida: '#9e2a2b',
  saidaFundo: '#fbe4e4',
  alerta: '#b45309',
  alertaFundo: '#fef3c7',
  branco: '#ffffff',
};

// Tema Material Design 3 do React Native Paper personalizado com as cores do Stocker
export const stockerTheme = {
  ...MD3LightTheme,
  roundness: 12,
  colors: {
    ...MD3LightTheme.colors,
    primary: coresStocker.primaria,
    onPrimary: coresStocker.branco,
    primaryContainer: coresStocker.creme,
    onPrimaryContainer: coresStocker.primariaEscura,
    secondary: coresStocker.primariaMedia,
    onSecondary: coresStocker.branco,
    secondaryContainer: coresStocker.chipInativo,
    onSecondaryContainer: coresStocker.primariaEscura,
    background: coresStocker.fundo,
    onBackground: coresStocker.primariaEscura,
    surface: coresStocker.fundoClaro,
    onSurface: coresStocker.primariaEscura,
    surfaceVariant: coresStocker.creme,
    onSurfaceVariant: coresStocker.textoSecundario,
    outline: coresStocker.borda,
    error: coresStocker.saida,
    onError: coresStocker.branco,
    errorContainer: coresStocker.saidaFundo,
    onErrorContainer: coresStocker.saida,
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level0: 'transparent',
      level1: coresStocker.fundoClaro,
      level2: coresStocker.creme,
      level3: coresStocker.creme,
    },
  },
};
