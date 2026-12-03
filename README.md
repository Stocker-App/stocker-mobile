# Stocker Mobile

Aplicativo mobile em React Native (Expo) para controle de estoque, integrado à **Stocker API** (Spring Boot + PostgreSQL).

## Tema do app

### Estoque para pequenos negócios

## Tecnologias do app

- **React Native** + **Expo**
- **React Navigation** (Stack + Bottom tabs)
- **React Native Paper** (Material Design 3 com tema personalizado do Stocker)
- **AsyncStorage** para persistência de sessão JWT
- **react-native-svg** para o gráfico de movimentações no Dashboard

## Tecnologias da API e Banco de dados

- **Java 21** + **Maven** + **Spring Boot**
- **PostgreSQL 16**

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

## Documentação do projeto

Os documentos complementares da entrega estão na pasta [`docs/`](docs/README.md):

- [Documentação da API](docs/api.md): rotas, parâmetros, autenticação e exemplos de JSON.
- [Arquitetura](docs/arquitetura.md): comunicação entre o app, a API e o banco.
- [Esquema do banco de dados](docs/banco-de-dados.md): tabelas, campos principais e relacionamentos.
- [Relatório de participação](docs/participacao.md): contribuição de cada integrante.

## Como executar

> **Atenção:** é necessário que a Stocker API esteja acessível para que o app funcione. Como o [repositório do back-end](https://github.com/lfernandonassau/MBF202602001) é privado para quem não tem permissão, use o deploy público: <https://stocker-api-5opi.onrender.com>.

Como a API está sendo hospedada no **Render** com o plano gratuito, ela pode demorar a responder na primeira vez, pois o Render desliga a API quando ela fica inativa por muito tempo e precisa iniciá-la de novo. É importante levar isso em consideração ao testar para não confundir com o app bugado se demorar muito para responder de primeira!

1. Baixe o ZIP ou clone o repositório. Se tiver baixado o ZIP, extraia em alguma pasta do seu dispositivo.

2. Abra um terminal na pasta.

3. Instale as dependências:

   ```sh
   npm install
   ```

4. Configure o endereço da API criando um arquivo `.env` na raiz da pasta do projeto (baseado no arquivo de exemplo `.env.example`, ou só modifique ele diretamente e remova o .example do final):

   ```env
   EXPO_PUBLIC_API_URL=https://stocker-api-5opi.onrender.com
   ```

   > O arquivo `.env.example` já aponta para o deploy público. Para testar uma API local em um celular físico, substitua a URL pelo IP da máquina que executa a API; nesse caso, `localhost` aponta para o próprio telefone. Não inclua tokens, senhas ou outras credenciais nesse arquivo.

5. Inicie o servidor do Expo:

   ```sh
   npx expo start
   ```

6. Escaneie o QR Code no app **Expo Go** (Android/iOS) ou digite o endereço manualmente.
