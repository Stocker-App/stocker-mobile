// Arquivo que define o formulário da tela de movimentação de produtos do app

import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Button, HelperText, SegmentedButtons, Surface, Text, TextInput } from 'react-native-paper';
import ImagemProduto from '../components/ImagemProduto';
import { apiFetch } from '../services/api';
import { coresStocker } from '../theme/theme';

export default function MovimentacaoFormScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { produto } = route.params;

  const [tipo, setTipo] = useState('ENTRADA');
  const [quantidadeTexto, setQuantidadeTexto] = useState('1');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const saldoAtual = produto.quantidadeAtual ?? 0;
  const qtdNumero = Number(quantidadeTexto);
  const qtdValida = Number.isInteger(qtdNumero) && qtdNumero > 0;
  const saldoPrevisto = qtdValida
    ? tipo === 'ENTRADA'
      ? saldoAtual + qtdNumero
      : saldoAtual - qtdNumero
    : saldoAtual;

  const registrar = async () => {
    setErro('');

    if (!qtdValida) {
      setErro('Informe uma quantidade inteira maior que zero.');
      return;
    }

    if (tipo === 'SAIDA' && qtdNumero > saldoAtual) {
      setErro(`Saldo insuficiente em estoque. Disponível: ${saldoAtual}.`);
      return;
    }

    setSalvando(true);
    try {
      await apiFetch('/movimentacoes', {
        method: 'POST',
        body: JSON.stringify({
          produtoId: produto.id,
          tipo,
          quantidade: qtdNumero,
          observacao: observacao.trim() || null,
        }),
      });
      navigation.goBack();
    } catch (err) {
      setErro(err.message || 'Não foi possível registrar a movimentação.');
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
        <Surface style={styles.cardProduto} elevation={1}>
          <ImagemProduto uri={produto.imagemUrl} style={styles.imagem} />
          <View style={styles.infoProduto}>
            <Text variant="titleMedium" style={styles.nomeProduto}>
              {produto.nome}
            </Text>
            <Text variant="bodyMedium" style={styles.saldoTexto}>
              Estoque atual: <Text style={styles.negrito}>{saldoAtual}</Text>
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.saldoTexto,
                saldoPrevisto < 0 && styles.saldoInvalido,
              ]}
            >
              Novo estoque: <Text style={styles.negrito}>{saldoPrevisto}</Text>
            </Text>
          </View>
        </Surface>

        <Surface style={styles.cardForm} elevation={1}>
          <SegmentedButtons
            value={tipo}
            onValueChange={(novoTipo) => {
              setTipo(novoTipo);
              setErro('');
            }}
            buttons={[
              {
                value: 'ENTRADA',
                label: '+ Entrada',
                icon: 'arrow-down-bold-circle-outline',
              },
              {
                value: 'SAIDA',
                label: '− Saída',
                icon: 'arrow-up-bold-circle-outline',
              },
            ]}
          />

          <TextInput
            label="Quantidade *"
            value={quantidadeTexto}
            onChangeText={setQuantidadeTexto}
            mode="outlined"
            keyboardType="number-pad"
            style={styles.input}
          />

          <TextInput
            label="Observação (opcional)"
            value={observacao}
            onChangeText={setObservacao}
            mode="outlined"
            maxLength={255}
            placeholder="Ex.: Reposição ou venda"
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
              onPress={registrar}
              loading={salvando}
              disabled={salvando}
              style={styles.btnAcao}
            >
              {salvando
                ? 'Registrando...'
                : tipo === 'ENTRADA'
                  ? 'Registrar entrada'
                  : 'Registrar saída'}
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
    gap: 14,
  },
  cardProduto: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 16,
    padding: 14,
    gap: 14,
  },
  imagem: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  infoProduto: {
    flex: 1,
    gap: 3,
  },
  nomeProduto: {
    color: coresStocker.primariaEscura,
    fontWeight: '700',
  },
  saldoTexto: {
    color: coresStocker.textoSecundario,
  },
  saldoInvalido: {
    color: coresStocker.saida,
  },
  negrito: {
    fontWeight: '800',
  },
  cardForm: {
    backgroundColor: coresStocker.fundoClaro,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  input: {
    backgroundColor: coresStocker.creme,
  },
  acoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btnAcao: {
    flex: 1,
  },
});
