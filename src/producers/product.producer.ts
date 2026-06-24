import amqplib from 'amqplib'
import { injectable, inject } from 'tsyringe'
import type { IProductProducer } from './IProductProducer.js'
import type { ILogger } from '../logger/ILogger.js'
import { LOGGER_TOKEN } from '../types/tokens.js'

const EXCHANGE = 'app.direct'
const ROUTING_KEY = 'products'

@injectable()
export class ProductProducer implements IProductProducer {
  #channel: amqplib.Channel | null = null
  #model: amqplib.ChannelModel | null = null

  constructor(
    @inject(LOGGER_TOKEN)
    private readonly logger: ILogger
  ) {}

  private async getChannel(): Promise<amqplib.Channel> {
    if (this.#channel) return this.#channel

    const url = process.env.RABBITMQ_URL ?? 'amqp://admin:admin@localhost:5672'
    this.#model = await amqplib.connect(url)
    this.#channel = await this.#model.createChannel()

    this.#model.on('error', (err: Error) => {
      this.logger.error('RabbitMQ connection error', { message: err.message })
      this.#channel = null
      this.#model = null
    })

    this.#model.on('close', () => {
      this.#channel = null
      this.#model = null
    })

    this.logger.info('RabbitMQ connected', { exchange: EXCHANGE, routingKey: ROUTING_KEY })
    return this.#channel
  }

  async publish(operation: string, payload: unknown): Promise<void> {
    const channel = await this.getChannel()
    const content = Buffer.from(JSON.stringify(payload))

    channel.publish(EXCHANGE, ROUTING_KEY, content, {
      persistent: true,
      contentType: 'application/json',
      headers: { 'x-operation': operation },
    })

    this.logger.debug('Message published', { operation, exchange: EXCHANGE, routingKey: ROUTING_KEY })
  }
}
