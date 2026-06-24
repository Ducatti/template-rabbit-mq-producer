export interface Product {
  id: string
  name: string
  price: number
}

export interface CreateProductDto {
  name: string
  price: number
}

export interface UpdateProductDto {
  name?: string
  price?: number
}

export interface ProductListResponse {
  data: Product[]
  total: number
}