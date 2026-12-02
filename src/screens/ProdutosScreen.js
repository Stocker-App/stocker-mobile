// Arquivo que define a tela de produtos do app

import { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, ScrollView, StyleSheet,View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ActivityIndicator, Button, Card, Chip, FAB, IconButton, Searchbar, Snackbar, Text } from 'react-native-paper';
import ImagemProduto from '../components/ImagemProduto';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';
import { formatarMoeda } from '../utils/formatadores';

function normalizarLista(resposta) {
  if (Array.isArray(resposta)) return resposta;
  return resposta?.content || [];
}

function normalizarCategorias(lista) {
  return normalizarLista(lista).map((cat) => {
    if (typeof cat === 'string') {
      return { id: cat, nome: cat };
    }
    const nome = cat.nome ?? cat.categoriaNome ?? String(cat.id ?? '');
    const id = cat.id ?? cat.categoriaId ?? nome;
    return { id, nome };
  });
}

export default function ProdutosScreen() {
  const navigation = useNavigation();

  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Tudo');

  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagemSnack, setMensagemSnack] = useState('');

  const carregarDados = useCallback(async (silencioso = false) => {
    if (silencioso) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErro('');

    try {
      const [respostaProdutos, respostaCategorias] = await Promise.all([
        apiFetch('/produtos'),
        apiFetch('/produtos/opcoes-categorias'),
      ]);
      setProdutos(normalizarLista(respostaProdutos));
      setCategorias(normalizarCategorias(respostaCategorias));
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar os produtos.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarDados(false);
    }, [carregarDados])
  );

  const confirmarExclusao = (produto) => {
    Alert.alert(
      'Remover produto',
      `Deseja remover "${produto.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiFetch(`/produtos/${produto.id}`, { method: 'DELETE' });
              setMensagemSnack('Produto removido com sucesso!');
              await carregarDados(true);
            } catch (err) {
              setErro(err.message || 'Não foi possível remover o produto.');
            }
          },
        },
      ]
    );
  };

  const termoBusca = busca.trim().toLowerCase();
  const listaFiltrada = produtos.filter((produto) => {
    const correspondeBusca = (produto.nome || '')
      .toLowerCase()
      .includes(termoBusca);
    const correspondeCategoria =
      categoriaAtiva === 'Tudo' || produto.categoriaNome === categoriaAtiva;
    return correspondeBusca && correspondeCategoria;
  });

  const renderProduto = ({ item }) => (
    <Card
      style={styles.card}
      mode="elevated"
      onPress={() =>
        navigation.navigate('ProdutoDetalhes', { produtoId: item.id })
      }
    >
      <View style={styles.cardLinha}>
        <ImagemProduto uri={item.imagemUrl} style={styles.cardImagem} />

        <View style={styles.cardConteudo}>
          <Text variant="titleMedium" style={styles.cardNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <Text variant="titleSmall" style={styles.cardPreco}>
            {formatarMoeda(item.preco)}
          </Text>
          <Text variant="bodySmall" style={styles.cardCategoria} numberOfLines={1}>
            {item.categoriaNome || 'Sem categoria'}
          </Text>

          <View
            style={[
              styles.badgeEstoque,
              item.estoqueBaixo && styles.badgeEstoqueAlerta,
            ]}
          >
            <Text
              variant="labelSmall"
              style={[
                styles.badgeTexto,
                item.estoqueBaixo && styles.badgeTextoAlerta,
              ]}
            >
              Estoque: {item.quantidadeAtual ?? 0}
            </Text>
          </View>
        </View>

        <View style={styles.cardAcoes}>
          <IconButton
            icon="swap-vertical"
            size={20}
            iconColor={coresStocker.primaria}
            accessibilityLabel={`Movimentar estoque de ${item.nome}`}
            onPress={() =>
              navigation.navigate('MovimentacaoForm', { produto: item })
            }
          />
          <IconButton
            icon="pencil-outline"
            size={20}
            iconColor={coresStocker.primaria}
            accessibilityLabel={`Editar ${item.nome}`}
            onPress={() =>
              navigation.navigate('ProdutoForm', { produto: item, categorias })
            }
          />
          <IconButton
            icon="delete-outline"
            size={20}
            iconColor={coresStocker.saida}
            accessibilityLabel={`Excluir ${item.nome}`}
            onPress={() => confirmarExclusao(item)}
          />
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.tela}>
      <View style={styles.topo}>
        <Searchbar
          placeholder="Busque por um produto"
          value={busca}
          onChangeText={setBusca}
          style={styles.busca}
          inputStyle={styles.buscaInput}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtros}
        >
          <Chip
            selected={categoriaAtiva === 'Tudo'}
            onPress={() => setCategoriaAtiva('Tudo')}
            style={[
              styles.chip,
              categoriaAtiva === 'Tudo' && styles.chipAtivo,
            ]}
            textStyle={styles.chipTexto}
          >
            Tudo
          </Chip>

          {categorias.map((cat) => {
            const ativo = categoriaAtiva === cat.nome;
            return (
              <Chip
                key={String(cat.id)}
                selected={ativo}
                onPress={() => setCategoriaAtiva(cat.nome)}
                style={[styles.chip, ativo && styles.chipAtivo]}
                textStyle={styles.chipTexto}
              >
                {cat.nome}
              </Chip>
            );
          })}
        </ScrollView>
      </View>

      {carregando && produtos.length === 0 ? (
        <View style={styles.central}>
          <ActivityIndicator size="large" color={coresStocker.primaria} />
          <Text variant="bodyMedium" style={styles.estadoTexto}>
            Carregando produtos...
          </Text>
        </View>
      ) : erro ? (
        <View style={styles.central}>
          <Text variant="bodyMedium" style={styles.erroTexto}>
            {erro}
          </Text>
          <Button mode="contained" onPress={() => carregarDados(false)}>
            Tentar novamente
          </Button>
        </View>
      ) : (
        <FlatList
          data={listaFiltrada}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderProduto}
          contentContainerStyle={styles.listaConteudo}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarDados(true)}
              colors={[coresStocker.primaria]}
            />
          }
          ListEmptyComponent={
            <View style={styles.central}>
              <Text variant="bodyLarge" style={styles.estadoTexto}>
                Nenhum produto encontrado.
              </Text>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        color={coresStocker.branco}
        accessibilityLabel="Adicionar produto"
        onPress={() => navigation.navigate('ProdutoForm', { categorias })}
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
  topo: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 10,
  },
  busca: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 28,
  },
  buscaInput: {
    color: coresStocker.primariaEscura,
  },
  filtros: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    backgroundColor: coresStocker.chipInativo,
  },
  chipAtivo: {
    backgroundColor: coresStocker.creme,
  },
  chipTexto: {
    color: coresStocker.primariaEscura,
  },
  listaConteudo: {
    padding: 16,
    paddingBottom: 96,
    gap: 12,
  },
  card: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  cardImagem: {
    width: 78,
    height: 78,
    borderRadius: 12,
  },
  cardConteudo: {
    flex: 1,
    gap: 3,
  },
  cardNome: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
  },
  cardPreco: {
    color: coresStocker.primaria,
    fontWeight: '700',
  },
  cardCategoria: {
    color: coresStocker.textoSecundario,
  },
  badgeEstoque: {
    alignSelf: 'flex-start',
    backgroundColor: coresStocker.creme,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 3,
  },
  badgeEstoqueAlerta: {
    backgroundColor: coresStocker.saidaFundo,
  },
  badgeTexto: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
  },
  badgeTextoAlerta: {
    color: coresStocker.saida,
  },
  cardAcoes: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -6,
  },
  central: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  estadoTexto: {
    color: coresStocker.primariaEscura,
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
