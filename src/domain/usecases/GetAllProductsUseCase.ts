import { ProductRepository } from '../ports/ProductRepository';
import { ProductOutputPort } from '../ports/ProductOutputPort';

export class GetAllProductsUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly outputPort: ProductOutputPort
  ) {}

  async execute(): Promise<void> {
    try {
      const products = await this.productRepository.findAll();
      this.outputPort.presentProducts(products);
    } catch (error) {
      this.outputPort.presentError(error as Error);
    }
  }
}
