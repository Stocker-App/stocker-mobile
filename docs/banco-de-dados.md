# Esquema do banco de dados

O Stocker usa **PostgreSQL** e possui um **deploy público no Neon**. A API em **Java + Spring Boot** (com **deploy público no Render**) acessa o banco com **Spring Data JPA/Hibernate** e configura a conexão por variáveis de ambiente. O app mobile não se conecta diretamente ao banco: **todas as operações passam pela API**.

## Entidades persistidas

| Tabela | Campos principais | Restrições e observações |
| --- | --- | --- |
| `usuarios` | `id` (PK), `nome`, `username`, `password`, `role`, `ativo` | `username` é único. `password` guarda a senha com hash BCrypt, não em texto puro. `role` representa o perfil (`ADMIN` ou `USER`). |
| `categorias` | `id` (PK), `nome`, `descricao` | `nome` é obrigatório e único. |
| `produtos` | `id` (PK), `nome`, `preco`, `quantidade_atual`, `estoque_minimo`, `imagem_url`, `ativo`, `categoria_id` (FK) | `categoria_id` pode ser nulo. A inativação preserva produtos que já têm movimentações relacionadas. |
| `movimentacoes` | `id` (PK), `produto_id` (FK), `tipo`, `quantidade`, `estoque_anterior`, `estoque_posterior`, `observacao`, `data`, `estornada` | `produto_id` é obrigatório. `tipo` é `ENTRADA` ou `SAIDA`; o estorno é registrado pelo campo `estornada`. |

`EstoqueBaixo` e `SeveridadeAlerta` são enums usados pela aplicação, não tabelas. Os alertas e os indicadores do dashboard são derivados dos produtos e movimentações persistidos.

## Relacionamentos

```mermaid
erDiagram
    CATEGORIAS o|--o{ PRODUTOS : classifica
    PRODUTOS ||--o{ MOVIMENTACOES : registra

    CATEGORIAS {
        BIGINT id PK
        VARCHAR nome UK
        VARCHAR descricao
    }
    PRODUTOS {
        BIGINT id PK
        VARCHAR nome
        DECIMAL preco
        INTEGER quantidade_atual
        INTEGER estoque_minimo
        VARCHAR imagem_url
        BOOLEAN ativo
        BIGINT categoria_id FK
    }
    MOVIMENTACOES {
        BIGINT id PK
        BIGINT produto_id FK
        VARCHAR tipo
        INTEGER quantidade
        INTEGER estoque_anterior
        INTEGER estoque_posterior
        VARCHAR observacao
        TIMESTAMP data
        BOOLEAN estornada
    }
    USUARIOS {
        BIGINT id PK
        VARCHAR nome
        VARCHAR username UK
        VARCHAR password
        VARCHAR role
        BOOLEAN ativo
    }
```

- Uma categoria pode classificar vários produtos; cada produto pode estar sem categoria ou pertencer a uma categoria.
- Um produto pode ter várias movimentações; cada movimentação pertence a exatamente um produto.
- Usuários são usados na autenticação e não possuem relacionamento persistido com produtos ou movimentações neste modelo.

## Persistência e configuração

A API usa PostgreSQL. Em desenvolvimento, a configuração aceita `DB_URL`, `DB_USER` e `DB_PASS`; no deploy, esses valores são fornecidos ao serviço da API no Render para a instância PostgreSQL do Neon. O Hibernate mantém o esquema sincronizado com as entidades JPA (`spring.jpa.hibernate.ddl-auto=update`).
