import { ProductRepository } from '../ports/ProductRepository';
import { ProductOutputPort } from '../ports/ProductOutputPort';

export interface UpdateProductRequest {
  id: string;
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
}

export class UpdateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly outputPort: ProductOutputPort
  ) {}

  async execute(request: UpdateProductRequest): Promise<void> {
    try {
      const product = await this.productRepository.findById(request.id);
      
      if (!product) {
        throw new Error(`Product with id ${request.id} not found`);
      }

      // Apply updates
      if (request.name !== undefined) {
        product.updateName(request.name);
      }
      if (request.description !== undefined) {
        product.updateDescription(request.description);
      }
      if (request.price !== undefined) {
        product.changePrice(request.price);
      }
      if (request.stock !== undefined) {
        const adjustment = request.stock - product.stock;
        product.adjustStock(adjustment);
      }

      const updatedProduct = await this.productRepository.update(product);
      this.outputPort.presentProduct(updatedProduct);
    } catch (error) {
      this.outputPort.presentError(error as Error);
    }
  }
}
