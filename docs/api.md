# Documentação da API Stocker

Este documento descreve os contratos utilizados pelo app Stocker Mobile e os principais endpoints disponíveis na API própria.

## Endereço e autenticação

- URL do deploy público: `https://stocker-api-5opi.onrender.com`
- As rotas são chamadas por HTTPS e trocam JSON.
- `GET /ping` e `POST /auth/login` são públicos.
- As demais rotas abaixo exigem `Authorization: Bearer <token>`.
- O Render, serviço utilizado para hospedar a API, pode demorar um pouco para responder após um período sem uso, pois a API está sendo hospedada no plano gratuito.

### Login

`POST /auth/login`

Requisição:

```json
{
  "username": "admin",
  "password": "<senha>"
}
```

Resposta `200 OK`:

```json
{
  "token": "<jwt>",
  "id": 1,
  "nome": "Administrador",
  "username": "admin",
  "role": "ADMIN"
}
```

### Sessão e cadastro administrativo

| Método e rota | Acesso | Uso |
| --- | --- | --- |
| `GET /auth/me` | Autenticado | Recupera os dados do usuário associado ao token. |
| `POST /auth/register` | `ADMIN` | Cadastra usuário; corpo: `{ "nome": "...", "username": "...", "password": "...", "role": "USER" }`. |

## Categorias

| Método e rota | Uso e resposta |
| --- | --- |
| `GET /categorias` | Lista categorias como `{ id, nome, descricao }`. |
| `GET /categorias/{id}` | Retorna uma categoria pelo identificador. |
| `POST /categorias` | Cria uma categoria; corpo `{ "nome": "Mercearia", "descricao": "Alimentos e bebidas" }`; resposta `201 Created`. |
| `PUT /categorias/{id}` | Atualiza nome e descrição; usa o mesmo formato de corpo; resposta `200 OK`. |
| `DELETE /categorias/{id}` | Exclui categoria sem produtos associados; resposta `204 No Content`. |

## Produtos

### Listagem e filtros

`GET /produtos` aceita os parâmetros opcionais `busca`, `categoriaId`, `categoria`, `ativo`, `incluirInativos` e `estoqueBaixo`. Retorna uma lista de produtos.

| Método e rota | Uso e resposta |
| --- | --- |
| `GET /produtos/opcoes-categorias` | Lista categorias para filtros e formulários. |
| `GET /produtos/{id}` | Retorna detalhes de um produto. |
| `POST /produtos` | Cria produto; resposta `201 Created`. |
| `PUT /produtos/{id}` | Atualiza produto; resposta `200 OK`. |
| `DELETE /produtos/{id}` | Inativa produto e preserva histórico; resposta `204 No Content`. |
| `PATCH /produtos/{id}/reativar` | Reativa produto inativo; resposta `200 OK`. |

Corpo de exemplo para criação/edição:

```json
{
  "nome": "Arroz 5 kg",
  "preco": 28.9,
  "quantidadeAtual": 0,
  "estoqueMinimo": 10,
  "imagemUrl": "https://exemplo.org/arroz.png",
  "categoriaId": 2
}
```

Uma resposta de produto contém `id`, `nome`, `preco`, `quantidadeAtual`, `estoqueMinimo`, `imagemUrl`, `ativo`, `categoriaId`, `categoriaNome` e `estoqueBaixo`. A categoria pode ser indicada por `categoriaId` ou `categoriaNome`.

## Movimentações

| Método e rota | Parâmetros/uso |
| --- | --- |
| `GET /movimentacoes` | Lista paginada; aceita `tipo`, `produtoId`, `busca`, `inicio`, `fim`, `page`, `size` e `sort`. O padrão ordena por `data` decrescente. |
| `GET /movimentacoes/{id}` | Consulta movimentação pelo identificador. |
| `GET /movimentacoes/opcoes-produtos` | Lista produtos ativos para selecionar no formulário. |
| `GET /movimentacoes/resumo` | Retorna agregados de entradas e saídas. |
| `POST /movimentacoes` | Registra entrada ou saída; resposta `201 Created`. |
| `PATCH /movimentacoes/{id}` | Atualiza a observação da movimentação. |
| `POST /movimentacoes/{id}/estornar` | Estorna uma movimentação e reverte o saldo. |
| `DELETE /movimentacoes` | Limpa o histórico, após confirmação no app; resposta `204 No Content`. |

Corpo de exemplo para uma entrada ou saída:

```json
{
  "produtoId": 4,
  "tipo": "ENTRADA",
  "quantidade": 5,
  "observacao": "Reposição"
}
```

`tipo` aceita `ENTRADA` ou `SAIDA`; quantidade deve ser positiva. Uma resposta de movimentação contém `id`, `produtoId`, `produtoNome`, `imagemUrl`, `categoriaNome`, `tipo`, `quantidade`, `estoqueAnterior`, `estoquePosterior`, `observacao`, `data` e `estornada`.

## Dashboard e alertas

| Método e rota | Parâmetros/uso |
| --- | --- |
| `GET /dashboard/resumo` | Indicadores: produtos, unidades, valor em estoque e contagens de alerta/entradas/saídas. |
| `GET /dashboard/movimentacoes-recentes?limite=6` | Lista as movimentações recentes; `limite` é opcional. |
| `GET /dashboard/movimentacoes-por-dia?dias=7` | Série diária de entradas e saídas; `dias` é opcional. |
| `GET /dashboard/estoque-por-categoria` | Agregados de estoque por categoria. |
| `GET /alertas` | Lista produtos em alerta; aceita `severidade` (`CRITICO` ou `BAIXO`). |
| `GET /alertas/contagem` | Retorna a contagem de alertas. |

## Erros comuns

| HTTP | Significado |
| --- | --- |
| `400 Bad Request` | Corpo ou parâmetros inválidos; erros de validação podem incluir `fieldErrors`. |
| `401 Unauthorized` | Credenciais ou token ausente, inválido ou expirado. |
| `403 Forbidden` | Usuário autenticado sem permissão. |
| `404 Not Found` | Recurso não encontrado. |
| `409 Conflict` | Regra de negócio impede a operação, como saldo insuficiente ou categoria ainda associada a produtos. |

As respostas de erro incluem campos como `status`, `error`, `message` e `timestamp`, além de `fieldErrors` quando aplicável.
