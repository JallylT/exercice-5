import { Product } from '../../domain/entities/Product';
import { ProductRepository } from '../../domain/ports/ProductRepository';

export class InMemoryProductRepository implements ProductRepository {
  private products: Map<string, Product> = new Map();

  async save(product: Product): Promise<Product> {
    if (this.products.has(product.id)) {
      throw new Error(`Product with id ${product.id} already exists`);
    }
    this.products.set(product.id, product);
    return product;
  }

  async findById(id: string): Promise<Product | null> {
    return this.products.get(id) || null;
  }

  async update(product: Product): Promise<Product> {
    if (!this.products.has(product.id)) {
      throw new Error(`Product with id ${product.id} not found`);
    }
    this.products.set(product.id, product);
    return product;
  }

  async delete(id: string): Promise<void> {
    if (!this.products.has(id)) {
      throw new Error(`Product with id ${id} not found`);
    }
    this.products.delete(id);
  }

  async findAll(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  // Utility method for testing
  clear(): void {
    this.products.clear();
  }
}
