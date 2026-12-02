// Arquivo que define o contexto de autenticação do app, que é usado para gerenciar o estado de autenticação do usuário

import { createContext, useCallback, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registrarCallbackNaoAutorizado } from '../services/api';

const ESTADO_INICIAL = {
  carregandoSessao: true,
  autenticado: false,
  token: null,
  usuario: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'RESTAURAR_SESSAO':
      return {
        carregandoSessao: false,
        autenticado: Boolean(action.payload?.token && action.payload?.usuario),
        token: action.payload?.token || null,
        usuario: action.payload?.usuario || null,
      };

    case 'LOGIN':
      return {
        carregandoSessao: false,
        autenticado: true,
        token: action.payload.token,
        usuario: action.payload.usuario,
      };

    case 'LOGOUT':
      return {
        carregandoSessao: false,
        autenticado: false,
        token: null,
        usuario: null,
      };

    default:
      return state;
  }
}

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, ESTADO_INICIAL);

  // Como o AsyncStorage é assíncrono (diferente do localStorage da web),
  // carregamos o token e o usuário salvos assim que o aplicativo inicia.
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const [token, usuarioSalvo] = await Promise.all([
          AsyncStorage.getItem('token'),
          AsyncStorage.getItem('usuario'),
        ]);

        if (token && usuarioSalvo) {
          dispatch({
            type: 'RESTAURAR_SESSAO',
            payload: { token, usuario: JSON.parse(usuarioSalvo) },
          });
          return;
        }
      } catch {
        await AsyncStorage.multiRemove(['token', 'usuario']);
      }

      dispatch({ type: 'RESTAURAR_SESSAO', payload: null });
    }

    restaurarSessao();
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove(['token', 'usuario']);
    dispatch({ type: 'LOGOUT' });
  }, []);

  // Registra o logout para ser chamado automaticamente caso a API retorne 401
  useEffect(() => {
    registrarCallbackNaoAutorizado(logout);
    return () => registrarCallbackNaoAutorizado(null);
  }, [logout]);

  const login = useCallback(async (dadosDoServidor) => {
    const usuario = {
      id: dadosDoServidor.id,
      nome: dadosDoServidor.nome,
      username: dadosDoServidor.username,
      role: dadosDoServidor.role,
    };

    await AsyncStorage.setItem('token', dadosDoServidor.token);
    await AsyncStorage.setItem('usuario', JSON.stringify(usuario));

    dispatch({
      type: 'LOGIN',
      payload: {
        token: dadosDoServidor.token,
        usuario,
      },
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
