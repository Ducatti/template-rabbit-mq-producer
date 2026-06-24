# Template RabbitMQ Producer — TypeScript + Fastify + DI

Template para criar **producers RabbitMQ** em TypeScript com Fastify e Dependency Injection via TSyringe. Expõe uma API REST que publica eventos no RabbitMQ a cada operação.

## Stack

- **Node.js** 22 (LTS)
- **Fastify** 5.8.5
- **TypeScript** 6.0
- **amqplib** 0.10 — cliente AMQP para RabbitMQ
- **TSyringe** — Dependency Injection
- **Pino** — logger estruturado

## Pré-requisitos

- Node.js 22+
- npm 10+
- RabbitMQ 3.13+ (veja [docs/RABBIT-MQ-INFOS.md](docs/RABBIT-MQ-INFOS.md) para subir localmente com Docker)

## Instalação

```bash
npm install
cp .env.example .env
```

## Variáveis de Ambiente

```env
PORT=3000
NODE_ENV=development
RABBITMQ_URL=amqp://admin:admin@localhost:5672
```

## Desenvolvimento

```bash
# Subir o RabbitMQ local
docker compose up -d

# Iniciar a API em modo watch
npm run dev
```

A API ficará disponível em `http://localhost:3000` e o Swagger em `http://localhost:3000/docs`.

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia em modo watch |
| `npm run build` | Compila TypeScript para `dist/` |
| `npm run typecheck` | Verifica tipos sem compilar |
| `npm run lint` | Lint do código |

## Estrutura do Projeto

```
src/
├── container.ts          # Registro de dependências (DI)
├── main.ts               # Entry point
├── server.ts             # Configuração Fastify + schemas
├── controllers/          # Camada HTTP
├── services/             # Regra de negócio + publicação de eventos
├── repositories/         # Acesso a dados
├── producers/            # Producers RabbitMQ
│   ├── IProductProducer.ts
│   └── product.producer.ts
├── routes/               # Definição de rotas
├── schemas/              # Schemas JSON compartilhados
├── logger/               # Abstração de log
└── types/                # Tipos e tokens de injeção
docs/
├── RABBIT-MQ-INFOS.md    # Configuração do broker local
└── PRODUCER-SETUP.md
```

## RabbitMQ — Publicação

Toda rota publica uma mensagem no exchange `app.direct` com routing key `products`. A operação é identificada pelo header `x-operation` da mensagem:

| Rota | Operação (`x-operation`) | Payload |
|------|--------------------------|---------|
| `GET /products` | `list` | `{ total }` |
| `GET /products/:id` | `get` | `{ id }` |
| `POST /products` | `create` | produto criado |
| `PUT /products/:id` | `update` | produto atualizado |
| `DELETE /products/:id` | `delete` | `{ id }` |

O producer (`ProductProducer`) é registrado como **singleton** — a conexão AMQP é estabelecida na primeira publicação e reutilizada. Em caso de erro ou fechamento da conexão, ela é reestabelecida automaticamente na próxima chamada.

## Endpoints

### Health

```
GET /health
```

### Produtos

```
GET    /products
GET    /products/:id
POST   /products       body: { name: string, price: number }
PUT    /products/:id   body: { name?: string, price?: number }
DELETE /products/:id
```

## Padrões Utilizados

- **Producer Pattern**: `IProductProducer` desacoplado do serviço via token DI
- **Dependency Injection**: TSyringe com tokens explícitos (`PRODUCT_PRODUCER_TOKEN`)
- **Repository Pattern**: abstração de acesso a dados (`IProductRepository`)
- **Service Layer**: regra de negócio e publicação de eventos centralizadas
- **Interface Contracts**: todas as dependências tipadas por interface

## Licença

ISC
