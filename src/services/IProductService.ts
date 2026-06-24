
import type { Product, CreateProductDto, UpdateProductDto } from '../types/product.js'

export interface IProductService {
  listProducts(): Promise<Product[]>
  getProduct(id: string): Promise<Product>
  createProduct(data: CreateProductDto): Promise<Product>
  updateProduct(id: string, data: UpdateProductDto): Promise<Product>
  deleteProduct(id: string): Promise<void>
}