import { injectable, inject } from 'tsyringe'
import type { IProductService } from './IProductService.js'
import type { IProductRepository } from '../repositories/IProductRepository.js'
import type { IProductProducer } from '../producers/IProductProducer.js'
import type { ILogger } from '../logger/ILogger.js'
import type { Product, CreateProductDto, UpdateProductDto } from '../types/product.js'
import { LOGGER_TOKEN, PRODUCT_REPOSITORY_TOKEN, PRODUCT_PRODUCER_TOKEN } from '../types/tokens.js'
import { NotFoundError } from '../types/errors.js'

@injectable()
export class ProductService implements IProductService {
  constructor(
    @inject(PRODUCT_REPOSITORY_TOKEN)
    private readonly repo: IProductRepository,
    @inject(PRODUCT_PRODUCER_TOKEN)
    private readonly producer: IProductProducer,
    @inject(LOGGER_TOKEN)
    private readonly logger: ILogger
  ) {}

  async listProducts(): Promise<Product[]> {
    this.logger.debug('Listing all products')
    const products = await this.repo.findAll()
    await this.producer.publish('list', { total: products.length })
    return products
  }

  async getProduct(id: string): Promise<Product> {
    const product = await this.repo.findById(id)
    if (!product) {
      this.logger.warn('Product does not exist', { id })
      throw new NotFoundError('Produto')
    }
    await this.producer.publish('get', { id })
    return product
  }

  async createProduct(data: CreateProductDto): Promise<Product> {
    const product = await this.repo.create(data)
    await this.producer.publish('create', product)
    return product
  }

  async updateProduct(id: string, data: UpdateProductDto): Promise<Product> {
    const product = await this.repo.update(id, data)
    if (!product) {
      this.logger.warn('Product does not exist for update', { id })
      throw new NotFoundError('Produto')
    }
    await this.producer.publish('update', product)
    return product
  }

  async deleteProduct(id: string): Promise<void> {
    const deleted = await this.repo.delete(id)
    if (!deleted) {
      this.logger.warn('Product does not exist for delete', { id })
      throw new NotFoundError('Produto')
    }
    await this.producer.publish('delete', { id })
  }
}