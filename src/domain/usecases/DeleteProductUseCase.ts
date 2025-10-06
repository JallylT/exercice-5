import { ProductRepository } from '../ports/ProductRepository';
import { ProductOutputPort } from '../ports/ProductOutputPort';

export class DeleteProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly outputPort: ProductOutputPort
  ) {}

  async execute(id: string): Promise<void> {
    try {
      const product = await this.productRepository.findById(id);
      
      if (!product) {
        throw new Error(`Product with id ${id} not found`);
      }

      await this.productRepository.delete(id);
      this.outputPort.presentSuccess(`Product with id ${id} deleted successfully`);
    } catch (error) {
      this.outputPort.presentError(error as Error);
    }
  }
}
