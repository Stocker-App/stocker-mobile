# Stocker Mobile

Aplicativo mobile em React Native (Expo) para controle de estoque de pequenos negócios, integrado à **Stocker API** (Spring Boot + PostgreSQL).

## Tecnologias

- **React Native** + **Expo**
- **React Navigation** (`@react-navigation/native-stack` + `@react-navigation/bottom-tabs`)
- **React Native Paper** (Material Design 3 com tema personalizado do Stocker)
- **AsyncStorage** para persistência de sessão JWT
- **react-native-svg** para o gráfico de movimentações no Dashboard

## Telas e Navegação

- **Pública:** `Login`
- **Abas principais (Bottom Tabs):**
  - `Dashboard` (`Início`): indicadores, alertas de reposição, gráfico de 7 dias e últimas movimentações
  - `Produtos`: busca, filtro por categoria, `FlatList` de produtos e ações rápidas
  - `Movimentacoes` (`Histórico`): busca, filtro por tipo (`Tudo`, `Entradas`, `Saídas`), estorno e limpeza de histórico
  - `Categorias`: listagem e gerenciamento de categorias
- **Telas empilhadas (Stack Navigator com parâmetros):**
  - `ProdutoDetalhes`: recebe `produtoId` e exibe detalhes completos do produto
  - `ProdutoForm`: criação e edição de produtos
  - `MovimentacaoForm`: registro de entrada/saída com prévia de saldo e validação
  - `CategoriaForm`: criação e edição de categorias

## Como executar

1. Instale as dependências:
   ```sh
   npx expo install
   ```

2. Configure o endereço da API criando um arquivo `.env` na raiz de `stocker-mobile` (baseado em `.env.example`):
   ```env
   EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:8080
   ```
   > No celular físico (Expo Go), `localhost` aponta para o próprio telefone. Use o IP da máquina onde a Stocker API está rodando.

3. Inicie o servidor do Expo:
   ```sh
   npm start
   ```

4. Escaneie o QR Code no app **Expo Go** (Android/iOS).
