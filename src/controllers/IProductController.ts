import type { FastifyRequest, FastifyReply } from 'fastify'
import type { CreateProductDto, UpdateProductDto } from '../types/product.js'

export interface IProductController {
  list(request: FastifyRequest, reply: FastifyReply): Promise<void>
  getById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void>
  create(
    request: FastifyRequest<{ Body: CreateProductDto }>,
    reply: FastifyReply
  ): Promise<void>
  update(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateProductDto }>,
    reply: FastifyReply
  ): Promise<void>
  delete(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void>
}