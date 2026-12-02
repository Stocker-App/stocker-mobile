// Arquivo que define a tela de formulário para criar ou editar categorias

import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Button,
  HelperText,
  Surface,
  TextInput,
} from 'react-native-paper';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';

export default function CategoriaFormScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const categoriaEditando = route.params?.categoria || null;

  const [nome, setNome] = useState(categoriaEditando?.nome || '');
  const [descricao, setDescricao] = useState(
    categoriaEditando?.descricao || ''
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const salvarCategoria = async () => {
    setErro('');
    const nomeLimpo = nome.trim();

    if (!nomeLimpo) {
      setErro('Informe o nome da categoria.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        nome: nomeLimpo,
        descricao: descricao.trim() || null,
      };

      if (categoriaEditando) {
        await apiFetch(`/categorias/${categoriaEditando.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/categorias', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      navigation.goBack();
    } catch (err) {
      setErro(err.message || 'Não foi possível salvar a categoria.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <Surface style={styles.card} elevation={1}>
          <TextInput
            label="Nome *"
            value={nome}
            onChangeText={setNome}
            mode="outlined"
            maxLength={80}
            style={styles.input}
            autoFocus
          />

          <TextInput
            label="Descrição (opcional)"
            value={descricao}
            onChangeText={setDescricao}
            mode="outlined"
            maxLength={255}
            multiline
            numberOfLines={3}
            style={styles.input}
          />

          {Boolean(erro) && (
            <HelperText type="error" visible={Boolean(erro)}>
              {erro}
            </HelperText>
          )}

          <View style={styles.acoes}>
            <Button
              mode="outlined"
              onPress={() => navigation.goBack()}
              disabled={salvando}
              style={styles.btnAcao}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={salvarCategoria}
              loading={salvando}
              disabled={salvando}
              style={styles.btnAcao}
            >
              {salvando ? 'Salvando...' : 'Salvar'}
            </Button>
          </View>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: coresStocker.fundo,
  },
  conteudo: {
    padding: 16,
  },
  card: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  input: {
    backgroundColor: coresStocker.creme,
  },
  acoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  btnAcao: {
    flex: 1,
  },
});
