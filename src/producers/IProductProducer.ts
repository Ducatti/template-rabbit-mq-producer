export interface IProductProducer {
  publish(operation: string, payload: unknown): Promise<void>
}
