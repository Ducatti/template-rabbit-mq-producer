import { randomUUID } from 'node:crypto'
import { injectable } from 'tsyringe'
import type { IProductRepository } from './IProductRepository.js'
import type { Product, CreateProductDto, UpdateProductDto } from '../types/product.js'

@injectable()
export class ProductMemoryRepository implements IProductRepository {
  readonly #products: Product[] = [
    { id: '1', name: 'Teclado mecânico', price: 450.00 },
    { id: '2', name: 'Monitor 27"',      price: 1800.00 },
    { id: '3', name: 'Webcam HD',        price: 320.00 },
  ]

  async findAll(): Promise<Product[]> {
    return [...this.#products]
  }

  async findById(id: string): Promise<Product | null> {
    return this.#products.find(p => p.id === id) ?? null
  }

  async create(data: CreateProductDto): Promise<Product> {
    const product: Product = { id: randomUUID(), ...data }
    this.#products.push(product)
    return product
  }

  async update(id: string, data: UpdateProductDto): Promise<Product | null> {
    const index = this.#products.findIndex(p => p.id === id)
    if (index === -1) return null
    this.#products[index] = { ...this.#products[index], ...data }
    return this.#products[index]
  }

  async delete(id: string): Promise<boolean> {
    const index = this.#products.findIndex(p => p.id === id)
    if (index === -1) return false
    this.#products.splice(index, 1)
    return true
  }
}