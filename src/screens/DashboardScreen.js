// Arquivo que define a tela do dashboard do app

import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ActivityIndicator, Button, ProgressBar, Surface, Text } from 'react-native-paper';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';
import { formatarDataCurta, formatarMoeda, formatarNumero } from '../utils/formatadores';

function paraDiaDoGrafico(item) {
  const [ano, mes, dia] = item.data.split('-').map(Number);
  const d = new Date(ano, mes - 1, dia);
  return {
    chave: item.data,
    rotulo: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
    entradas: item.entradas,
    saidas: item.saidas,
  };
}

function Indicadores({ dados }) {
  const itens = [
    { rotulo: 'Produtos cadastrados', valor: formatarNumero(dados.totalProdutos) },
    { rotulo: 'Unidades em estoque', valor: formatarNumero(dados.totalUnidadesEmEstoque) },
    { rotulo: 'Valor em estoque', valor: formatarMoeda(dados.valorTotalEstoque) },
    {
      rotulo: 'Abaixo do mínimo',
      valor: formatarNumero(dados.produtosEmAlerta),
      alerta: dados.produtosEmAlerta > 0,
    },
  ];

  return (
    <View style={styles.kpisGrade}>
      {itens.map((item) => (
        <Surface
          key={item.rotulo}
          style={[styles.kpiCard, item.alerta && styles.kpiCardAlerta]}
          elevation={1}
        >
          <Text variant="labelMedium" style={styles.kpiRotulo}>
            {item.rotulo}
          </Text>
          <Text
            variant="titleLarge"
            style={[styles.kpiValor, item.alerta && styles.kpiValorAlerta]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {item.valor}
          </Text>
        </Surface>
      ))}
    </View>
  );
}

function PrecisaRepor({ lista, aoTocarProduto }) {
  const ordenada = [...lista].sort(
    (a, b) =>
      a.quantidadeAtual / (a.estoqueMinimo || 1) -
      b.quantidadeAtual / (b.estoqueMinimo || 1)
  );

  return (
    <Surface style={styles.painel} elevation={1}>
      <Text variant="titleMedium" style={styles.painelTitulo}>
        Precisa de reposição
      </Text>

      {ordenada.length === 0 ? (
        <Text variant="bodyMedium" style={styles.vazio}>
          Tudo certo: nenhum produto abaixo do mínimo.
        </Text>
      ) : (
        <View style={styles.listaRepor}>
          {ordenada.slice(0, 6).map((p) => {
            const esgotado = p.severidade === 'CRITICO';
            const progresso = Math.max(
              0,
              Math.min(1, (p.percentualEstoque ?? 0) / 100)
            );
            return (
              <TouchableOpacity
                key={p.produtoId}
                style={styles.reporItem}
                activeOpacity={0.7}
                onPress={() => aoTocarProduto(p.produtoId)}
              >
                <View style={styles.reporLinha}>
                  <Text
                    variant="bodyMedium"
                    style={styles.reporNome}
                    numberOfLines={1}
                  >
                    {p.produtoNome}
                  </Text>
                  <Text
                    variant="labelMedium"
                    style={[
                      styles.reporStatus,
                      esgotado && styles.reporStatusCritico,
                    ]}
                  >
                    {esgotado
                      ? 'Esgotado'
                      : `${p.quantidadeAtual} de ${p.estoqueMinimo}`}
                  </Text>
                </View>
                <ProgressBar
                  progress={progresso}
                  color={esgotado ? coresStocker.saida : coresStocker.alerta}
                  style={styles.barraProgresso}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </Surface>
  );
}

function GraficoMovimentacao({ dias }) {
  const [larguraContainer, setLarguraContainer] = useState(320);

  if (!dias.length) {
    return null;
  }

  const L = Math.max(260, larguraContainer);
  const A = 190;
  const margem = { topo: 22, base: 26, lado: 8 };
  const areaH = A - margem.topo - margem.base;
  const faixa = (L - margem.lado * 2) / dias.length;
  const larguraBarra = Math.min(18, Math.max(8, faixa / 3));
  const maximo = Math.max(1, ...dias.flatMap((d) => [d.entradas, d.saidas]));
  const y = (v) => margem.topo + areaH - (v / maximo) * areaH;
  const yBase = margem.topo + areaH;

  return (
    <Surface style={styles.painel} elevation={1}>
      <Text variant="titleMedium" style={styles.painelTitulo}>
        Entradas e saídas (7 dias)
      </Text>

      <View style={styles.legenda}>
        <View style={styles.legendaItem}>
          <View style={[styles.legendaCor, { backgroundColor: coresStocker.entrada }]} />
          <Text variant="labelMedium" style={styles.legendaTexto}>
            Entradas
          </Text>
        </View>
        <View style={styles.legendaItem}>
          <View style={[styles.legendaCor, { backgroundColor: coresStocker.saida }]} />
          <Text variant="labelMedium" style={styles.legendaTexto}>
            Saídas
          </Text>
        </View>
      </View>

      <View
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0) setLarguraContainer(w);
        }}
      >
        <Svg width={L} height={A} viewBox={`0 0 ${L} ${A}`}>
          <Line
            x1={margem.lado}
            x2={L - margem.lado}
            y1={yBase}
            y2={yBase}
            stroke={coresStocker.borda}
            strokeWidth={1.5}
          />
          {dias.map((d, i) => {
            const centro = margem.lado + faixa * i + faixa / 2;
            const alturaEntrada = yBase - y(d.entradas);
            const alturaSaida = yBase - y(d.saidas);

            return (
              <G key={d.chave}>
                <Rect
                  x={centro - larguraBarra - 2}
                  y={y(d.entradas)}
                  width={larguraBarra}
                  height={alturaEntrada}
                  rx={3}
                  fill={coresStocker.entrada}
                />
                <Rect
                  x={centro + 2}
                  y={y(d.saidas)}
                  width={larguraBarra}
                  height={alturaSaida}
                  rx={3}
                  fill={coresStocker.saida}
                />
                {d.entradas > 0 && (
                  <SvgText
                    x={centro - larguraBarra / 2 - 2}
                    y={y(d.entradas) - 5}
                    fontSize={10}
                    fontWeight="bold"
                    fill={coresStocker.primariaEscura}
                    textAnchor="middle"
                  >
                    {d.entradas}
                  </SvgText>
                )}
                {d.saidas > 0 && (
                  <SvgText
                    x={centro + larguraBarra / 2 + 2}
                    y={y(d.saidas) - 5}
                    fontSize={10}
                    fontWeight="bold"
                    fill={coresStocker.primariaEscura}
                    textAnchor="middle"
                  >
                    {d.saidas}
                  </SvgText>
                )}
                <SvgText
                  x={centro}
                  y={A - 6}
                  fontSize={11}
                  fill={coresStocker.textoSecundario}
                  textAnchor="middle"
                >
                  {d.rotulo}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    </Surface>
  );
}

function UltimasMovimentacoes({ lista }) {
  return (
    <Surface style={styles.painel} elevation={1}>
      <Text variant="titleMedium" style={styles.painelTitulo}>
        Últimas movimentações
      </Text>

      {lista.length === 0 ? (
        <Text variant="bodyMedium" style={styles.vazio}>
          Nenhuma movimentação registrada ainda.
        </Text>
      ) : (
        <View style={styles.listaRecentes}>
          {lista.map((m, idx) => {
            const entrada = m.tipo === 'ENTRADA';
            return (
              <View
                key={m.id}
                style={[
                  styles.recenteItem,
                  idx < lista.length - 1 && styles.recenteDivisor,
                  m.estornada && styles.recenteEstornada,
                ]}
              >
                <View style={styles.recenteInfo}>
                  <Text
                    variant="bodyMedium"
                    style={styles.recenteNome}
                    numberOfLines={1}
                  >
                    {m.produtoNome}
                  </Text>
                  <Text variant="bodySmall" style={styles.recenteSub}>
                    {entrada ? 'Entrada' : 'Saída'}
                    {m.estornada ? ' (estornada)' : ''} • {formatarDataCurta(m.data)}
                  </Text>
                </View>
                <Text
                  variant="titleSmall"
                  style={[
                    styles.recenteQtd,
                    { color: entrada ? coresStocker.entrada : coresStocker.saida },
                  ]}
                >
                  {entrada ? '+' : '−'}
                  {m.quantidade}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </Surface>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation();
  const [resumo, setResumo] = useState(null);
  const [alertas, setAlertas] = useState([]);
  const [porDia, setPorDia] = useState([]);
  const [recentes, setRecentes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async (silencioso = false) => {
    if (silencioso) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErro('');

    try {
      const [r, a, d, m] = await Promise.all([
        apiFetch('/dashboard/resumo'),
        apiFetch('/alertas'),
        apiFetch('/dashboard/movimentacoes-por-dia?dias=7'),
        apiFetch('/dashboard/movimentacoes-recentes?limite=6'),
      ]);
      setResumo(r);
      setAlertas(a || []);
      setPorDia((d || []).map(paraDiaDoGrafico));
      setRecentes(m || []);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar o dashboard.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar(false);
    }, [carregar])
  );

  const hojeRaw = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const hoje = hojeRaw.charAt(0).toUpperCase() + hojeRaw.slice(1);

  return (
    <ScrollView
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          onRefresh={() => carregar(true)}
          colors={[coresStocker.primaria]}
        />
      }
    >
      <View style={styles.cabecalho}>
        <Text variant="headlineMedium" style={styles.titulo}>
          Visão geral
        </Text>
        <Text variant="bodyMedium" style={styles.dataHoje}>
          {hoje}
        </Text>
      </View>

      {carregando && !resumo ? (
        <View style={styles.estadoCentral}>
          <ActivityIndicator size="large" color={coresStocker.primaria} />
          <Text variant="bodyMedium" style={styles.vazio}>
            Carregando dados do estoque...
          </Text>
        </View>
      ) : erro ? (
        <Surface style={styles.painel} elevation={1}>
          <Text variant="bodyMedium" style={styles.erroTexto}>
            {erro}
          </Text>
          <Button
            mode="contained"
            onPress={() => carregar(false)}
            style={styles.btnTentar}
          >
            Tentar novamente
          </Button>
        </Surface>
      ) : resumo ? (
        <>
          <Indicadores dados={resumo} />
          <PrecisaRepor
            lista={alertas}
            aoTocarProduto={(produtoId) =>
              navigation.navigate('ProdutoDetalhes', { produtoId })
            }
          />
          <GraficoMovimentacao dias={porDia} />
          <UltimasMovimentacoes lista={recentes} />
        </>
      ) : null}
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
    gap: 14,
  },
  cabecalho: {
    marginBottom: 4,
  },
  titulo: {
    color: coresStocker.primariaEscura,
    fontWeight: '800',
  },
  dataHoje: {
    color: coresStocker.textoSecundario,
    marginTop: 2,
  },
  estadoCentral: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  kpisGrade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    width: '48.5%',
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 14,
    padding: 14,
    justifyContent: 'space-between',
  },
  kpiCardAlerta: {
    backgroundColor: coresStocker.alertaFundo,
  },
  kpiRotulo: {
    color: coresStocker.textoSecundario,
    marginBottom: 6,
  },
  kpiValor: {
    color: coresStocker.primariaEscura,
    fontWeight: '800',
  },
  kpiValorAlerta: {
    color: coresStocker.alerta,
  },
  painel: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 16,
    padding: 16,
  },
  painelTitulo: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
    marginBottom: 12,
  },
  vazio: {
    color: coresStocker.textoSecundario,
  },
  erroTexto: {
    color: coresStocker.saida,
    marginBottom: 12,
  },
  btnTentar: {
    alignSelf: 'flex-start',
  },
  listaRepor: {
    gap: 12,
  },
  reporItem: {
    gap: 5,
  },
  reporLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  reporNome: {
    flex: 1,
    color: coresStocker.primariaEscura,
    fontWeight: '600',
  },
  reporStatus: {
    color: coresStocker.alerta,
    fontWeight: '700',
  },
  reporStatusCritico: {
    color: coresStocker.saida,
  },
  barraProgresso: {
    height: 7,
    borderRadius: 4,
    backgroundColor: coresStocker.creme,
  },
  legenda: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  legendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendaCor: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendaTexto: {
    color: coresStocker.textoSecundario,
  },
  listaRecentes: {
    gap: 2,
  },
  recenteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  recenteDivisor: {
    borderBottomWidth: 1,
    borderBottomColor: coresStocker.borda,
  },
  recenteEstornada: {
    opacity: 0.55,
  },
  recenteInfo: {
    flex: 1,
  },
  recenteNome: {
    color: coresStocker.primariaEscura,
    fontWeight: '600',
  },
  recenteSub: {
    color: coresStocker.textoSecundario,
    marginTop: 2,
  },
  recenteQtd: {
    fontWeight: '800',
  },
});
