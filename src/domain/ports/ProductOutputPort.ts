import { Product } from '../entities/Product';

// Output Port (Interface)
export interface ProductOutputPort {
  presentProduct(product: Product): void;
  presentProducts(products: Product[]): void;
  presentError(error: Error): void;
  presentSuccess(message: string): void;
}
