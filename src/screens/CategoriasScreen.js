// Arquivo que define a tela de categorias do app

import { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ActivityIndicator, Button, Card, FAB, IconButton, Snackbar, Text } from 'react-native-paper';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';

export default function CategoriasScreen() {
  const navigation = useNavigation();

  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState('');
  const [mensagemSnack, setMensagemSnack] = useState('');

  const carregarCategorias = useCallback(async (silencioso = false) => {
    if (silencioso) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErro('');

    try {
      const resposta = await apiFetch('/categorias');
      setCategorias(Array.isArray(resposta) ? resposta : []);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar as categorias.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarCategorias(false);
    }, [carregarCategorias])
  );

  const confirmarExclusao = (categoria) => {
    Alert.alert(
      'Excluir categoria',
      `Deseja excluir a categoria "${categoria.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            setExcluindoId(categoria.id);
            try {
              await apiFetch(`/categorias/${categoria.id}`, { method: 'DELETE' });
              setMensagemSnack('Categoria excluída com sucesso.');
              await carregarCategorias(true);
            } catch (err) {
              setErro(err.message || 'Não foi possível excluir a categoria.');
            } finally {
              setExcluindoId(null);
            }
          },
        },
      ]
    );
  };

  const renderCategoria = ({ item }) => (
    <Card style={styles.card} mode="elevated">
      <View style={styles.cardLinha}>
        <View style={styles.cardConteudo}>
          <Text variant="titleMedium" style={styles.cardNome}>
            {item.nome}
          </Text>
          <Text variant="bodyMedium" style={styles.cardDescricao}>
            {item.descricao || 'Sem descrição'}
          </Text>
        </View>

        <View style={styles.cardAcoes}>
          <IconButton
            icon="pencil-outline"
            iconColor={coresStocker.primaria}
            accessibilityLabel={`Editar ${item.nome}`}
            onPress={() =>
              navigation.navigate('CategoriaForm', { categoria: item })
            }
          />
          <IconButton
            icon="delete-outline"
            iconColor={coresStocker.saida}
            disabled={excluindoId === item.id}
            accessibilityLabel={`Excluir ${item.nome}`}
            onPress={() => confirmarExclusao(item)}
          />
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.tela}>
      {carregando && categorias.length === 0 ? (
        <View style={styles.central}>
          <ActivityIndicator size="large" color={coresStocker.primaria} />
          <Text variant="bodyMedium" style={styles.estadoTexto}>
            Carregando categorias...
          </Text>
        </View>
      ) : erro ? (
        <View style={styles.central}>
          <Text variant="bodyMedium" style={styles.erroTexto}>
            {erro}
          </Text>
          <Button mode="contained" onPress={() => carregarCategorias(false)}>
            Tentar novamente
          </Button>
        </View>
      ) : (
        <FlatList
          data={categorias}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderCategoria}
          contentContainerStyle={styles.listaConteudo}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarCategorias(true)}
              colors={[coresStocker.primaria]}
            />
          }
          ListEmptyComponent={
            <View style={styles.central}>
              <Text variant="titleMedium" style={styles.estadoTitulo}>
                Nenhuma categoria cadastrada
              </Text>
              <Text variant="bodyMedium" style={styles.estadoTexto}>
                Crie uma categoria para organizar os produtos.
              </Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('CategoriaForm')}
              >
                Criar categoria
              </Button>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        color={coresStocker.branco}
        accessibilityLabel="Nova categoria"
        onPress={() => navigation.navigate('CategoriaForm')}
      />

      <Snackbar
        visible={Boolean(mensagemSnack)}
        onDismiss={() => setMensagemSnack('')}
        duration={3000}
      >
        {mensagemSnack}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: coresStocker.fundo,
  },
  listaConteudo: {
    padding: 16,
    paddingBottom: 96,
    gap: 12,
  },
  card: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 16,
  },
  cardLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 8,
  },
  cardConteudo: {
    flex: 1,
    gap: 4,
  },
  cardNome: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
  },
  cardDescricao: {
    color: coresStocker.textoSecundario,
  },
  cardAcoes: {
    flexDirection: 'row',
  },
  central: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  estadoTitulo: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
  },
  estadoTexto: {
    color: coresStocker.textoSecundario,
    textAlign: 'center',
  },
  erroTexto: {
    color: coresStocker.saida,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    backgroundColor: coresStocker.primaria,
  },
});
