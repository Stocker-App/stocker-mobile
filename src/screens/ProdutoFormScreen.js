// Arquivo que define o formulário da tela de produtos do app

import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ActivityIndicator, Button, Chip, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import ImagemProduto from '../components/ImagemProduto';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';
import { parsePrecoParaNumero } from '../utils/formatadores';

function normalizarCategorias(lista) {
  const arr = Array.isArray(lista) ? lista : lista?.content || [];
  return arr.map((cat) => {
    if (typeof cat === 'string') return { id: cat, nome: cat };
    const nome = cat.nome ?? cat.categoriaNome ?? String(cat.id ?? '');
    const id = cat.id ?? cat.categoriaId ?? nome;
    return { id, nome };
  });
}

export default function ProdutoFormScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const produtoEditando = route.params?.produto || null;
  const categoriasIniciais = route.params?.categorias || [];

  const [categorias, setCategorias] = useState(categoriasIniciais);
  const [carregandoCats, setCarregandoCats] = useState(categoriasIniciais.length === 0);

  const [nome, setNome] = useState(produtoEditando?.nome || '');
  const [preco, setPreco] = useState(
    produtoEditando?.preco != null
      ? Number(produtoEditando.preco).toFixed(2).replace('.', ',')
      : ''
  );
  const [categoriaId, setCategoriaId] = useState(
    produtoEditando?.categoriaId != null ? String(produtoEditando.categoriaId) : ''
  );
  const [imagemUrl, setImagemUrl] = useState(produtoEditando?.imagemUrl || '');
  const [quantidadeInicial, setQuantidadeInicial] = useState('');
  const [estoqueMinimo, setEstoqueMinimo] = useState(
    produtoEditando?.estoqueMinimo != null
      ? String(produtoEditando.estoqueMinimo)
      : ''
  );

  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState('');

  useEffect(() => {
    async function carregarCategorias() {
      if (categoriasIniciais.length > 0) return;
      try {
        const resp = await apiFetch('/produtos/opcoes-categorias');
        const lista = normalizarCategorias(resp);
        setCategorias(lista);
        if (produtoEditando && !categoriaId) {
          const match = lista.find(
            (c) =>
              String(c.id) === String(produtoEditando.categoriaId) ||
              c.nome === produtoEditando.categoriaNome
          );
          if (match) setCategoriaId(String(match.id));
        }
      } catch {
        setErroForm('Não foi possível carregar as categorias.');
      } finally {
        setCarregandoCats(false);
      }
    }
    carregarCategorias();
  }, [categoriasIniciais.length, produtoEditando, categoriaId]);

  const salvarProduto = async () => {
    setErroForm('');
    const precoNumerico = parsePrecoParaNumero(preco);

    if (!nome.trim() || !categoriaId) {
      setErroForm('Preencha nome, preço e selecione uma categoria.');
      return;
    }

    if (!Number.isFinite(precoNumerico) || precoNumerico < 0) {
      setErroForm('Informe um preço válido (ex.: 1500,00 ou 1500.00).');
      return;
    }

    const qtdInicial =
      quantidadeInicial.trim() === '' ? 0 : Number(quantidadeInicial);
    if (!produtoEditando && (!Number.isInteger(qtdInicial) || qtdInicial < 0)) {
      setErroForm(
        'Informe uma quantidade inicial inteira maior ou igual a zero.'
      );
      return;
    }

    const minimo = estoqueMinimo.trim() === '' ? 0 : Number(estoqueMinimo);
    if (!Number.isInteger(minimo) || minimo < 0) {
      setErroForm('Informe um estoque mínimo inteiro maior ou igual a zero.');
      return;
    }

    const idNumerico = Number(categoriaId);
    const payload = {
      nome: nome.trim(),
      preco: Number(precoNumerico.toFixed(2)),
      categoriaId: Number.isNaN(idNumerico) ? categoriaId : idNumerico,
      imagemUrl: imagemUrl.trim() || null,
      estoqueMinimo: minimo,
      ...(!produtoEditando ? { quantidadeAtual: 0 } : {}),
    };

    setSalvando(true);
    try {
      if (produtoEditando) {
        await apiFetch(`/produtos/${produtoEditando.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        const criado = await apiFetch('/produtos', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        if (qtdInicial > 0 && criado?.id) {
          await apiFetch('/movimentacoes', {
            method: 'POST',
            body: JSON.stringify({
              produtoId: criado.id,
              tipo: 'ENTRADA',
              quantidade: qtdInicial,
              observacao: 'Estoque inicial',
            }),
          });
        }
      }
      navigation.goBack();
    } catch (err) {
      setErroForm(err.message || 'Não foi possível salvar o produto.');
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
          {Boolean(imagemUrl.trim()) && (
            <ImagemProduto uri={imagemUrl} style={styles.preview} />
          )}

          <TextInput
            label="URL da imagem (opcional)"
            value={imagemUrl}
            onChangeText={setImagemUrl}
            mode="outlined"
            autoCapitalize="none"
            placeholder="https://..."
            style={styles.input}
          />

          <TextInput
            label="Nome do produto *"
            value={nome}
            onChangeText={setNome}
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Preço (ex.: 1500,00) *"
            value={preco}
            onChangeText={setPreco}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
          />

          <Text variant="labelLarge" style={styles.labelCategoria}>
            Categoria *
          </Text>

          {carregandoCats ? (
            <ActivityIndicator color={coresStocker.primaria} />
          ) : categorias.length === 0 ? (
            <Text variant="bodySmall" style={styles.semCategoria}>
              Nenhuma categoria cadastrada. Cadastre uma categoria primeiro.
            </Text>
          ) : (
            <View style={styles.listaCategorias}>
              {categorias.map((cat) => {
                const selecionada = String(cat.id) === String(categoriaId);
                return (
                  <Chip
                    key={String(cat.id)}
                    selected={selecionada}
                    onPress={() => setCategoriaId(String(cat.id))}
                    style={[styles.chip, selecionada && styles.chipAtivo]}
                    textStyle={styles.chipTexto}
                  >
                    {cat.nome}
                  </Chip>
                );
              })}
            </View>
          )}

          <View style={styles.linhaDupla}>
            {!produtoEditando && (
              <TextInput
                label="Estoque inicial"
                value={quantidadeInicial}
                onChangeText={setQuantidadeInicial}
                mode="outlined"
                keyboardType="number-pad"
                style={[styles.input, styles.inputMetade]}
              />
            )}
            <TextInput
              label="Estoque mínimo"
              value={estoqueMinimo}
              onChangeText={setEstoqueMinimo}
              mode="outlined"
              keyboardType="number-pad"
              style={[styles.input, styles.inputMetade]}
            />
          </View>

          {Boolean(erroForm) && (
            <HelperText type="error" visible={Boolean(erroForm)}>
              {erroForm}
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
              onPress={salvarProduto}
              loading={salvando}
              disabled={salvando}
              style={styles.btnAcao}
            >
              {salvando
                ? 'Salvando...'
                : produtoEditando
                  ? 'Salvar'
                  : 'Adicionar'}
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
    paddingBottom: 32,
  },
  card: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  preview: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 4,
  },
  input: {
    backgroundColor: coresStocker.creme,
  },
  labelCategoria: {
    color: coresStocker.primariaEscura,
    marginTop: 4,
  },
  semCategoria: {
    color: coresStocker.saida,
  },
  listaCategorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  chip: {
    backgroundColor: coresStocker.chipInativo,
  },
  chipAtivo: {
    backgroundColor: coresStocker.creme,
    borderWidth: 1,
    borderColor: coresStocker.primaria,
  },
  chipTexto: {
    color: coresStocker.primariaEscura,
  },
  linhaDupla: {
    flexDirection: 'row',
    gap: 10,
  },
  inputMetade: {
    flex: 1,
  },
  acoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  btnAcao: {
    flex: 1,
  },
});
