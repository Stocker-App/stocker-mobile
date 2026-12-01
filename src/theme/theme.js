import { MD3LightTheme } from 'react-native-paper';

// Paleta oficial do Stocker (mesma identidade visual do stocker-web)
export const coresStocker = {
  primaria: '#593c33',       // Marrom sidebar / cabeçalhos
  primariaEscura: '#260808', // Marrom bem escuro para textos e destaques
  primariaMedia: '#694d44',  // Marrom médio para botões secundários
  fundo: '#c8a588',          // Bege terroso de fundo principal
  fundoClaro: '#ebd6c3',     // Bege claro para cards e inputs
  creme: '#ffead9',          // Creme claro para destaques e texto sobre escuro
  chipInativo: '#dfb99b',    // Bege intermediário para filtros
  borda: 'rgba(38, 8, 8, 0.16)',
  textoSecundario: '#4b362d',
  entrada: '#2e6f40',        // Verde para entradas de estoque
  entradaFundo: '#dff3e4',
  saida: '#9e2a2b',          // Vermelho terroso para saídas e erros
  saidaFundo: '#fbe4e4',
  alerta: '#b45309',         // Âmbar para estoque baixo
  alertaFundo: '#fef3c7',
  branco: '#ffffff',
};

// Tema Material Design 3 (React Native Paper) personalizado com as cores do Stocker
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
