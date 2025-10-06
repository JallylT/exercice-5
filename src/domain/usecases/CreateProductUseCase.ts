import { Product } from '../entities/Product';
import { ProductRepository } from '../ports/ProductRepository';
import { ProductOutputPort } from '../ports/ProductOutputPort';

export interface CreateProductRequest {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
}

export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly outputPort: ProductOutputPort
  ) {}

  async execute(request: CreateProductRequest): Promise<void> {
    try {
      const product = Product.create(
        request.id,
        request.name,
        request.description,
        request.price,
        request.stock
      );

      const savedProduct = await this.productRepository.save(product);
      this.outputPort.presentProduct(savedProduct);
    } catch (error) {
      this.outputPort.presentError(error as Error);
    }
  }
}
