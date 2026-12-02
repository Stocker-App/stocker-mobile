// Arquivo que define a URL da API e funções auxiliares para requisições HTTP

import AsyncStorage from '@react-native-async-storage/async-storage';

// No Expo, variáveis públicas começam com EXPO_PUBLIC_.
// Em celular físico, substitua localhost pelo IP da máquina na rede local
// usando um arquivo .env na raiz do projeto:
// Exemplo: EXPO_PUBLIC_API_URL=http://192.168.0.15:8080
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';

let onUnauthorizedCallback = null;

export function registrarCallbackNaoAutorizado(callback) {
  onUnauthorizedCallback = callback;
}

export async function apiFetch(caminho, opcoes = {}) {
  const token = await AsyncStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...opcoes.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers,
  });

  if (resposta.status === 401) {
    await AsyncStorage.multiRemove(['token', 'usuario']);
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  const texto = await resposta.text();
  let dados = null;
  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = null;
    }
  }

  if (!resposta.ok) {
    throw new Error(dados?.message || 'Erro ao comunicar com o servidor.');
  }

  return dados;
}
