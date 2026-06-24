
import type { Product, CreateProductDto, UpdateProductDto } from '../types/product.js'

export interface IProductRepository {
  findAll(): Promise<Product[]>
  findById(id: string): Promise<Product | null>
  create(data: CreateProductDto): Promise<Product>
  update(id: string, data: UpdateProductDto): Promise<Product | null>
  delete(id: string): Promise<boolean>
}