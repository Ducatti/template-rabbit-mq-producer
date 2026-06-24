import type { FastifyPluginAsync } from 'fastify'
import { container } from '../container.js'
import { PRODUCT_CONTROLLER_TOKEN } from '../types/tokens.js'
import type { IProductController } from '../controllers/IProductController.js'
import type { CreateProductDto, UpdateProductDto } from '../types/product.js'

const idParam = {
  type: 'object',
  properties: { id: { type: 'string', description: 'ID do produto' } },
  required: ['id'],
} as const

export const productRoutes: FastifyPluginAsync = async (app) => {
  const ctrl = container.resolve<IProductController>(PRODUCT_CONTROLLER_TOKEN)

  app.get('/', {
    schema: {
      tags: ['products'],
      summary: 'Listar produtos',
      response: {
        200: { $ref: 'ProductListResponse#' },
      },
    },
    handler: (req, reply) => ctrl.list(req, reply),
  })

  app.get<{ Params: { id: string } }>('/:id', {
    schema: {
      tags: ['products'],
      summary: 'Buscar produto por ID',
      params: idParam,
      response: {
        200: { $ref: 'Product#' },
        404: { $ref: 'ErrorResponse#' },
      },
    },
    handler: (req, reply) => ctrl.getById(req, reply),
  })

  app.post<{ Body: CreateProductDto }>('/', {
    schema: {
      tags: ['products'],
      summary: 'Criar produto',
      body: { $ref: 'CreateProductBody#' },
      response: {
        201: { $ref: 'Product#' },
      },
    },
    handler: (req, reply) => ctrl.create(req, reply),
  })

  app.put<{ Params: { id: string }; Body: UpdateProductDto }>('/:id', {
    schema: {
      tags: ['products'],
      summary: 'Atualizar produto',
      params: idParam,
      body: { $ref: 'UpdateProductBody#' },
      response: {
        200: { $ref: 'Product#' },
        404: { $ref: 'ErrorResponse#' },
      },
    },
    handler: (req, reply) => ctrl.update(req, reply),
  })

  app.delete<{ Params: { id: string } }>('/:id', {
    schema: {
      tags: ['products'],
      summary: 'Remover produto',
      params: idParam,
      response: {
        204: { type: 'null' },
        404: { $ref: 'ErrorResponse#' },
      },
    },
    handler: (req, reply) => ctrl.delete(req, reply),
  })
}