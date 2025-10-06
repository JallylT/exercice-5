import { InMemoryProductRepository } from '../../infrastructure/adapters/InMemoryProductRepository';
import { Product } from '../../domain/entities/Product';

describe('InMemoryProductRepository Integration Tests', () => {
  let repository: InMemoryProductRepository;

  beforeEach(() => {
    repository = new InMemoryProductRepository();
  });

  it('should save a product successfully', async () => {
    const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
    const savedProduct = await repository.save(product);
    expect(savedProduct).toBe(product);
  });

  it('should retrieve an existing product by id', async () => {
    const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
    await repository.save(product);
    const foundProduct = await repository.findById('1');
    expect(foundProduct?.name).toBe('Laptop');
  });

  it('should update an existing product', async () => {
    const product = Product.create('1', 'Laptop', 'Old description', 1200, 10);
    await repository.save(product);
    product.updateDescription('New description');
    await repository.update(product);
    const retrievedProduct = await repository.findById('1');
    expect(retrievedProduct?.description).toBe('New description');
  });
});
