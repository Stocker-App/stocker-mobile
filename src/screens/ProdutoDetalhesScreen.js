import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { coresStocker } from '../theme/theme';

export default function ProdutoDetalhesScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.texto}>
        Detalhes do Produto (Etapa 4)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: coresStocker.fundo },
  texto: { color: coresStocker.primariaEscura },
});
