// Arquivo que define a tela de login do app

import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import useAuth from '../hooks/useAuth';
import { API_URL } from '../services/api';
import { coresStocker } from '../theme/theme';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const { login } = useAuth();

  const handleLogin = async () => {
    const usuarioLimpo = username.trim();

    if (!usuarioLimpo || !password) {
      setErro('Informe o nome de usuário e a senha.');
      return;
    }

    setErro('');
    setCarregando(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usuarioLimpo, password }),
      });

      const texto = await resposta.text();
      const dados = texto ? JSON.parse(texto) : null;

      if (!resposta.ok) {
        setErro(dados?.message || 'Nome de usuário ou senha inválidos.');
        return;
      }

      await login(dados);
    } catch {
      setErro(
        `Não foi possível conectar ao servidor (${API_URL}). Verifique se a API está rodando.`
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.marca}>
          <Text variant="displaySmall" style={styles.titulo}>
            Stocker
          </Text>
          <Text variant="bodyMedium" style={styles.subtitulo}>
            Controle de estoque para pequenos negócios
          </Text>
        </View>

        <Surface style={styles.card} elevation={2}>
          <Text variant="headlineSmall" style={styles.cardTitulo}>
            Faça login
          </Text>

          <TextInput
            label="Nome de usuário"
            value={username}
            onChangeText={setUsername}
            mode="outlined"
            autoCapitalize="none"
            autoCorrect={false}
            left={<TextInput.Icon icon="account-outline" />}
            style={styles.input}
            returnKeyType="next"
          />

          <TextInput
            label="Senha"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={!mostrarSenha}
            autoCapitalize="none"
            left={<TextInput.Icon icon="lock-outline" />}
            right={
              <TextInput.Icon
                icon={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                onPress={() => setMostrarSenha((prev) => !prev)}
              />
            }
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />

          {Boolean(erro) && (
            <HelperText type="error" visible={Boolean(erro)} style={styles.erro}>
              {erro}
            </HelperText>
          )}

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={carregando}
            disabled={carregando}
            style={styles.botao}
            contentStyle={styles.botaoConteudo}
          >
            {carregando ? 'Entrando...' : 'Entrar'}
          </Button>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: coresStocker.primaria,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  marca: {
    alignItems: 'center',
    marginBottom: 28,
  },
  titulo: {
    color: coresStocker.creme,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subtitulo: {
    color: coresStocker.fundoClaro,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 20,
    padding: 22,
  },
  cardTitulo: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
    marginBottom: 18,
    textAlign: 'center',
  },
  input: {
    marginBottom: 12,
    backgroundColor: coresStocker.creme,
  },
  erro: {
    fontSize: 13,
    marginBottom: 8,
  },
  botao: {
    marginTop: 8,
    borderRadius: 12,
  },
  botaoConteudo: {
    paddingVertical: 6,
  },
});
