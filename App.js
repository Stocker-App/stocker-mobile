import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { stockerTheme } from './src/theme/theme';

// O PaperProvider é usado para fornecer o tema do React Native Paper para toda a aplicação

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={stockerTheme}>
        <AuthProvider>
          <StatusBar style="light" />
          <AppNavigator />
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
