// Arquivo que define a tela de detalhes de um produto do app

import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { ActivityIndicator, Button, Chip, Divider, Surface, Text } from 'react-native-paper';
import ImagemProduto from '../components/ImagemProduto';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';
import { formatarMoeda } from '../utils/formatadores';

export default function ProdutoDetalhesScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { produtoId } = route.params;

  const [produto, setProduto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [excluindo, setExcluindo] = useState(false);

  const carregarDetalhes = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const dados = await apiFetch(`/produtos/${produtoId}`);
      setProduto(dados);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar os detalhes.');
    } finally {
      setCarregando(false);
    }
  }, [produtoId]);

  useFocusEffect(
    useCallback(() => {
      carregarDetalhes();
    }, [carregarDetalhes])
  );

  const confirmarExclusao = () => {
    if (!produto) return;
    Alert.alert('Remover produto', `Deseja remover "${produto.nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          setExcluindo(true);
          try {
            await apiFetch(`/produtos/${produto.id}`, { method: 'DELETE' });
            navigation.goBack();
          } catch (err) {
            setErro(err.message || 'Não foi possível remover o produto.');
            setExcluindo(false);
          }
        },
      },
    ]);
  };

  if (carregando) {
    return (
      <View style={styles.central}>
        <ActivityIndicator size="large" color={coresStocker.primaria} />
        <Text variant="bodyMedium" style={styles.textoSecundario}>
          Carregando produto...
        </Text>
      </View>
    );
  }

  if (erro || !produto) {
    return (
      <View style={styles.central}>
        <Text variant="bodyMedium" style={styles.erroTexto}>
          {erro || 'Produto não encontrado.'}
        </Text>
        <Button mode="contained" onPress={carregarDetalhes}>
          Tentar novamente
        </Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      <Surface style={styles.card} elevation={2}>
        <ImagemProduto
          uri={produto.imagemUrl}
          style={styles.imagem}
          tamanhoIcone={56}
        />

        <View style={styles.infoTopo}>
          <Text variant="headlineSmall" style={styles.nome}>
            {produto.nome}
          </Text>
          <Text variant="headlineMedium" style={styles.preco}>
            {formatarMoeda(produto.preco)}
          </Text>

          <View style={styles.chips}>
            <Chip icon="tag-outline" style={styles.chip}>
              {produto.categoriaNome || 'Sem categoria'}
            </Chip>
            {produto.estoqueBaixo && (
              <Chip
                icon="alert-outline"
                style={[styles.chip, styles.chipAlerta]}
                textStyle={styles.chipAlertaTexto}
              >
                Estoque baixo
              </Chip>
            )}
          </View>
        </View>

        <Divider style={styles.divisor} />

        <View style={styles.metricas}>
          <View style={styles.metricaItem}>
            <Text variant="labelMedium" style={styles.textoSecundario}>
              Quantidade atual
            </Text>
            <Text variant="headlineSmall" style={styles.metricaValor}>
              {produto.quantidadeAtual ?? 0}
            </Text>
          </View>
          <View style={styles.metricaItem}>
            <Text variant="labelMedium" style={styles.textoSecundario}>
              Estoque mínimo
            </Text>
            <Text variant="headlineSmall" style={styles.metricaValor}>
              {produto.estoqueMinimo ?? 0}
            </Text>
          </View>
        </View>
      </Surface>

      <View style={styles.acoes}>
        <Button
          mode="contained"
          icon="swap-vertical"
          onPress={() => navigation.navigate('MovimentacaoForm', { produto })}
        >
          Movimentar estoque
        </Button>
        <Button
          mode="contained-tonal"
          icon="pencil-outline"
          onPress={() => navigation.navigate('ProdutoForm', { produto })}
        >
          Editar produto
        </Button>
        <Button
          mode="outlined"
          icon="delete-outline"
          textColor={coresStocker.saida}
          loading={excluindo}
          disabled={excluindo}
          onPress={confirmarExclusao}
        >
          Remover produto
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: coresStocker.fundo,
  },
  conteudo: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  central: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: coresStocker.fundo,
    padding: 24,
    gap: 12,
  },
  card: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 18,
    overflow: 'hidden',
  },
  imagem: {
    width: '100%',
    height: 210,
  },
  infoTopo: {
    padding: 16,
    gap: 6,
  },
  nome: {
    color: coresStocker.primariaEscura,
    fontWeight: '800',
  },
  preco: {
    color: coresStocker.primaria,
    fontWeight: '800',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  chip: {
    backgroundColor: coresStocker.creme,
  },
  chipAlerta: {
    backgroundColor: coresStocker.saidaFundo,
  },
  chipAlertaTexto: {
    color: coresStocker.saida,
    fontWeight: '700',
  },
  divisor: {
    backgroundColor: coresStocker.borda,
  },
  metricas: {
    flexDirection: 'row',
    padding: 16,
  },
  metricaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricaValor: {
    color: coresStocker.primariaEscura,
    fontWeight: '800',
    marginTop: 4,
  },
  textoSecundario: {
    color: coresStocker.textoSecundario,
  },
  erroTexto: {
    color: coresStocker.saida,
    textAlign: 'center',
  },
  acoes: {
    gap: 10,
  },
});
