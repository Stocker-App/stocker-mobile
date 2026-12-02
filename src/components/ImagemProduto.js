// Arquivo que define o componente ImagemProduto, que é usado para exibir a imagem de um produto no app

import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { coresStocker } from '../theme/theme';

export default function ImagemProduto({ uri, style, tamanhoIcone = 36 }) {
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    setFalhou(false);
  }, [uri]);

  const urlValida = typeof uri === 'string' && uri.trim().length > 0;

  if (!urlValida || falhou) {
    return (
      <View style={[styles.placeholder, style]}>
        <MaterialCommunityIcons
          name="package-variant-closed"
          size={tamanhoIcone}
          color={coresStocker.primaria}
        />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: uri.trim() }}
      style={[styles.imagem, style]}
      resizeMode="cover"
      onError={() => setFalhou(true)}
    />
  );
}

const styles = StyleSheet.create({
  imagem: {
    backgroundColor: coresStocker.creme,
  },
  placeholder: {
    backgroundColor: coresStocker.creme,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
