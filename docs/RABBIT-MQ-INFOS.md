# RabbitMQ — Setup local

RabbitMQ 3.13 com management UI, exchanges e filas pré-configuradas, e persistência de dados.

## Requisitos

- Docker
- Docker Compose

## Subir

```bash
docker compose up -d
```

Management UI disponível em `http://localhost:15672`  
Usuário: `admin` | Senha: `admin`

## Estrutura de arquivos

```
.
├── Dockerfile          # Imagem baseada em rabbitmq:3.13-management-alpine
├── docker-compose.yml  # Orquestra o container e o volume de dados
├── rabbitmq.conf       # Configuração do broker
└── definitions.json    # Exchanges, filas e bindings pré-criados
```

## Portas

| Porta | Protocolo | Uso |
|-------|-----------|-----|
| 5672  | AMQP      | Conexão de clientes (producers/consumers) |
| 15672 | HTTP      | Management UI e API REST |

## Exchanges

| Nome | Tipo | Descrição |
|------|------|-----------|
| `app.direct` | direct | Roteamento ponto-a-ponto por routing key exata |
| `app.topic` | topic | Roteamento por padrão (`*` = uma palavra, `#` = zero ou mais) |
| `app.fanout` | fanout | Broadcast — entrega para todas as filas ligadas, ignora routing key |
| `app.dlx` | direct | Dead Letter Exchange — recebe mensagens rejeitadas ou expiradas |

## Filas

| Nome | Exchange | Routing key | Dead letter |
|------|----------|-------------|-------------|
| `tasks` | `app.direct` | `tasks` | sim → `dead.letter` |
| `events` | `app.topic` | `#` | sim → `dead.letter` |
| `notifications` | `app.fanout` | — | não |
| `products` | `app.direct` | `products` | sim → `dead.letter` |
| `dead.letter` | `app.dlx` | `dead.tasks`, `dead.events`, `dead.products` | — |

Todas as filas são **durable** — sobrevivem a reinicializações do broker.

### Dead Letter

As filas `tasks`, `events` e `products` têm dead letter configurado. Mensagens que forem:

- rejeitadas com `requeue=false` (`basic.nack` / `basic.reject`)
- expiradas por TTL

...são automaticamente encaminhadas para a fila `dead.letter` via `app.dlx`.

## Persistência

Os dados do broker ficam em um volume Docker nomeado (`rabbitmq_data`). Isso garante que filas, mensagens e configurações persistam entre reinicializações do container.

```bash
# Ver o volume
docker volume inspect rabbitmq_data

# Remover os dados (apaga tudo)
docker compose down -v
```

## Comandos úteis

```bash
# Subir em background
docker compose up -d

# Ver logs
docker compose logs -f rabbitmq

# Parar sem apagar dados
docker compose down

# Parar e apagar volume de dados
docker compose down -v

# Verificar saúde do broker
docker exec rabbitmq rabbitmq-diagnostics ping
```

## Customização

Para adicionar ou alterar exchanges, filas e bindings, edite o [definitions.json](definitions.json) e reinicie o container. As definições são carregadas na inicialização via `management.load_definitions` no [rabbitmq.conf](rabbitmq.conf).

> **Atenção:** definições já existentes no volume não são sobrescritas ao reiniciar. Para forçar o recarregamento, remova o volume com `docker compose down -v` antes de subir novamente.
