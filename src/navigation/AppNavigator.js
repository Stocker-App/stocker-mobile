// Arquivo que define a navegação do app, incluindo telas de login, dashboard, produtos, movimentações e categorias

import { Alert, StyleSheet, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, IconButton, Text } from 'react-native-paper';

import useAuth from '../hooks/useAuth';
import { coresStocker } from '../theme/theme';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProdutosScreen from '../screens/ProdutosScreen';
import ProdutoDetalhesScreen from '../screens/ProdutoDetalhesScreen';
import ProdutoFormScreen from '../screens/ProdutoFormScreen';
import MovimentacaoFormScreen from '../screens/MovimentacaoFormScreen';
import MovimentacoesScreen from '../screens/MovimentacoesScreen';
import CategoriasScreen from '../screens/CategoriasScreen';
import CategoriaFormScreen from '../screens/CategoriaFormScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: coresStocker.primaria,
    background: coresStocker.fundo,
    card: coresStocker.primaria,
    text: coresStocker.creme,
    border: coresStocker.borda,
  },
};

function BotaoSair() {
  const { usuario, logout } = useAuth();

  const confirmarLogout = () => {
    Alert.alert('Sair do Stocker', 'Deseja encerrar a sua sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <View style={styles.headerDireita}>
      {usuario?.nome ? (
        <Text variant="labelMedium" style={styles.nomeUsuario} numberOfLines={1}>
          {usuario.nome.split(' ')[0]}
        </Text>
      ) : null}
      <IconButton
        icon="logout"
        iconColor={coresStocker.creme}
        size={22}
        accessibilityLabel="Sair"
        onPress={confirmarLogout}
      />
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: coresStocker.primaria },
        headerTintColor: coresStocker.creme,
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <BotaoSair />,
        tabBarStyle: {
          backgroundColor: coresStocker.primaria,
          borderTopColor: coresStocker.borda,
          height: 62,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarActiveTintColor: coresStocker.creme,
        tabBarInactiveTintColor: 'rgba(255, 234, 217, 0.55)',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icones = {
            Dashboard: 'view-dashboard-outline',
            Produtos: 'package-variant-closed',
            Movimentacoes: 'swap-vertical-bold',
            Categorias: 'tag-multiple-outline',
          };
          return (
            <MaterialCommunityIcons
              name={icones[route.name] || 'circle-outline'}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Visão Geral', tabBarLabel: 'Início' }}
      />
      <Tab.Screen
        name="Produtos"
        component={ProdutosScreen}
        options={{ title: 'Produtos' }}
      />
      <Tab.Screen
        name="Movimentacoes"
        component={MovimentacoesScreen}
        options={{ title: 'Movimentações', tabBarLabel: 'Histórico' }}
      />
      <Tab.Screen
        name="Categorias"
        component={CategoriasScreen}
        options={{ title: 'Categorias' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { carregandoSessao, autenticado } = useAuth();

  if (carregandoSessao) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator size="large" color={coresStocker.primaria} />
        <Text variant="bodyMedium" style={styles.carregandoTexto}>
          Carregando sessão...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: coresStocker.primaria },
          headerTintColor: coresStocker.creme,
          headerTitleStyle: { fontWeight: '700' },
          animation: 'default',
        }}
      >
        {!autenticado ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="ProdutoDetalhes"
              component={ProdutoDetalhesScreen}
              options={{ title: 'Detalhes do Produto', animation: 'default' }}
            />
            <Stack.Screen
              name="ProdutoForm"
              component={ProdutoFormScreen}
              options={({ route }) => ({
                title: route.params?.produto ? 'Editar Produto' : 'Novo Produto',
              })}
            />
            <Stack.Screen
              name="MovimentacaoForm"
              component={MovimentacaoFormScreen}
              options={{ title: 'Movimentar Estoque', animation: 'default' }}
            />
            <Stack.Screen
              name="CategoriaForm"
              component={CategoriaFormScreen}
              options={({ route }) => ({
                title: route.params?.categoria ? 'Editar Categoria' : 'Nova Categoria',
              })}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: coresStocker.fundo,
    gap: 12,
  },
  carregandoTexto: {
    color: coresStocker.primariaEscura,
  },
  headerDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4,
  },
  nomeUsuario: {
    color: coresStocker.creme,
    maxWidth: 90,
  },
});
