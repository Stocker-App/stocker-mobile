// Arquivo que define a tela de movimentações do app

import { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Button, Card, IconButton, Searchbar, SegmentedButtons, Snackbar, Text } from 'react-native-paper';
import ImagemProduto from '../components/ImagemProduto';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';
import { formatarDataCompleta } from '../utils/formatadores';

export default function MovimentacoesScreen() {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [filtro, setFiltro] = useState('TODOS');
  const [busca, setBusca] = useState('');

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
      const pagina = await apiFetch('/movimentacoes?size=50&sort=data,desc');
      setMovimentacoes(pagina?.content || []);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar as movimentações.');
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

  const confirmarEstorno = (mov) => {
    Alert.alert(
      'Estornar movimentação',
      'Deseja estornar esta movimentação e reverter o saldo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Estornar',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiFetch(`/movimentacoes/${mov.id}/estornar`, {
                method: 'POST',
              });
              setMensagemSnack('Movimentação estornada com sucesso!');
              await carregarDados(true);
            } catch (err) {
              setErro(err.message || 'Não foi possível estornar.');
            }
          },
        },
      ]
    );
  };

  const confirmarLimparHistorico = () => {
    if (movimentacoes.length === 0) return;

    Alert.alert(
      'Apagar histórico',
      'Deseja apagar todo o histórico de movimentações?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar tudo',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiFetch('/movimentacoes', { method: 'DELETE' });
              setMovimentacoes([]);
              setMensagemSnack('Histórico de movimentações apagado!');
            } catch (err) {
              setErro(err.message || 'Não foi possível apagar o histórico.');
            }
          },
        },
      ]
    );
  };

  const termoBusca = busca.trim().toLowerCase();

  const listaFiltrada = movimentacoes.filter((item) => {
    const bateTipo = filtro === 'TODOS' || item.tipo === filtro;
    const textoMovimento =
      item.tipo === 'ENTRADA'
        ? `Entrou ${item.quantidade} ${item.quantidade === 1 ? 'unidade' : 'unidades'}`
        : `Saiu ${item.quantidade} ${item.quantidade === 1 ? 'unidade' : 'unidades'}`;

    const bateTexto =
      !termoBusca ||
      (item.produtoNome || '').toLowerCase().includes(termoBusca) ||
      textoMovimento.toLowerCase().includes(termoBusca) ||
      String(item.quantidade).includes(termoBusca) ||
      (item.observacao && item.observacao.toLowerCase().includes(termoBusca));

    return bateTipo && bateTexto;
  });

  const renderMovimentacao = ({ item: mov }) => {
    const entrada = mov.tipo === 'ENTRADA';
    const textoAcao = entrada
      ? `Entrou ${mov.quantidade} ${mov.quantidade === 1 ? 'unidade' : 'unidades'}`
      : `Saiu ${mov.quantidade} ${mov.quantidade === 1 ? 'unidade' : 'unidades'}`;

    return (
      <Card
        style={[
          styles.card,
          {
            backgroundColor: entrada
              ? coresStocker.entradaFundo
              : coresStocker.saidaFundo,
            opacity: mov.estornada ? 0.6 : 1,
          },
        ]}
        mode="elevated"
      >
        <View style={styles.cardLinha}>
          <ImagemProduto uri={mov.imagemUrl} style={styles.cardImagem} />

          <View style={styles.cardInfo}>
            <Text variant="titleMedium" style={styles.cardTitulo} numberOfLines={1}>
              {mov.produtoNome} {mov.estornada ? '(Estornada)' : ''}
            </Text>

            <Text
              variant="bodyMedium"
              style={[
                styles.textoQuantidade,
                { color: entrada ? coresStocker.entrada : coresStocker.saida },
              ]}
            >
              {textoAcao}
            </Text>

            <Text variant="bodySmall" style={styles.textoSecundario}>
              Saldo: {mov.estoqueAnterior} → {mov.estoquePosterior}
            </Text>

            {Boolean(mov.observacao) && (
              <Text variant="bodySmall" style={styles.textoSecundario}>
                {mov.observacao}
              </Text>
            )}

            <Text variant="labelSmall" style={styles.textoData}>
              {formatarDataCompleta(mov.data)}
            </Text>

            {!mov.estornada && (
              <Button
                mode="outlined"
                compact
                onPress={() => confirmarEstorno(mov)}
                style={styles.btnEstornar}
              >
                Estornar
              </Button>
            )}
          </View>
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.tela}>
      <View style={styles.topo}>
        <View style={styles.linhaBusca}>
          <Searchbar
            placeholder="Buscar movimentação ou produto..."
            value={busca}
            onChangeText={setBusca}
            style={styles.busca}
            inputStyle={styles.buscaInput}
          />
          <IconButton
            icon="delete-sweep-outline"
            mode="contained-tonal"
            containerColor={coresStocker.fundoClaro}
            iconColor={coresStocker.saida}
            size={24}
            accessibilityLabel="Apagar histórico de movimentações"
            onPress={confirmarLimparHistorico}
            disabled={movimentacoes.length === 0}
          />
        </View>

        <SegmentedButtons
          value={filtro}
          onValueChange={setFiltro}
          buttons={[
            { value: 'TODOS', label: 'Tudo' },
            { value: 'ENTRADA', label: 'Entradas' },
            { value: 'SAIDA', label: 'Saídas' },
          ]}
        />
      </View>

      {carregando && movimentacoes.length === 0 ? (
        <View style={styles.central}>
          <ActivityIndicator size="large" color={coresStocker.primaria} />
          <Text variant="bodyMedium" style={styles.estadoTexto}>
            Carregando histórico...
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
          renderItem={renderMovimentacao}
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
                Nenhuma movimentação encontrada.
              </Text>
            </View>
          }
        />
      )}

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
    paddingBottom: 8,
    gap: 10,
  },
  linhaBusca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  busca: {
    flex: 1,
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 28,
  },
  buscaInput: {
    color: coresStocker.primariaEscura,
  },
  listaConteudo: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardLinha: {
    flexDirection: 'row',
    padding: 12,
    gap: 12,
    alignItems: 'flex-start',
  },
  cardImagem: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  cardTitulo: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
  },
  textoQuantidade: {
    fontWeight: '700',
  },
  textoSecundario: {
    color: coresStocker.textoSecundario,
  },
  textoData: {
    color: coresStocker.textoSecundario,
    marginTop: 2,
  },
  btnEstornar: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  central: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
});
