# Arquitetura do Stocker

O aplicativo React Native consome a API REST própria do Stocker. A API autentica as requisições protegidas com tokens JWT, aplica as regras de negócio e lê ou grava os dados no banco de dados PostgreSQL, que possui um deploy público hospedado no Neon.

```mermaid
flowchart LR
    U[Usuário] --> APP[Stocker Mobile\nReact Native + Expo]
    APP -->|HTTPS / JSON\nLogin: POST /auth/login| API[Stocker API\nJava + Spring Boot]
    APP -->|HTTPS / JSON\nAuthorization: Bearer JWT| API
    API -->|JPA / JDBC\nconsultas e transações| DB[(PostgreSQL)]
    DB -->|resultados persistidos| API
    API -->|JSON + status HTTP| APP
```

## Fluxo resumido

1. O app envia as credenciais para `POST /auth/login`.
2. A API valida o usuário e devolve um token JWT e os dados básicos da conta.
3. O app mantém a sessão no dispositivo e envia o token como `Authorization: Bearer <token>` nas rotas protegidas.
4. A API valida a autorização, executa as regras de negócio e acessa o PostgreSQL.
5. A API responde em JSON; o app apresenta o resultado e informa estados de carregamento ou erro.

> **Observação importante:** O diagrama mostra o caminho principal. O repositório do back-end é gerenciado pelo professor e está atualmente marcado como privado, por isso este documento registra a arquitetura relevante à entrega do projeto de mobile sem depender do acesso a esse repositório.
