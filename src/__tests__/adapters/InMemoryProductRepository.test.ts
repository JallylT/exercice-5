import { InMemoryProductRepository } from '../../infrastructure/adapters/InMemoryProductRepository';
import { Product } from '../../domain/entities/Product';

describe('InMemoryProductRepository Integration Tests', () => {
  let repository: InMemoryProductRepository;

  beforeEach(() => {
    repository = new InMemoryProductRepository();
  });

  describe('save', () => {
    it('should save a product successfully', async () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);

      const savedProduct = await repository.save(product);

      expect(savedProduct).toBe(product);
      expect(savedProduct.id).toBe('1');
      expect(savedProduct.name).toBe('Laptop');
    });

    it('should throw error when saving product with duplicate id', async () => {
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      await repository.save(product1);

      const product2 = Product.create('1', 'Mouse', 'Wireless mouse', 25, 50);

      await expect(repository.save(product2)).rejects.toThrow(
        'Product with id 1 already exists'
      );
    });

    it('should save multiple products with different ids', async () => {
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      const product2 = Product.create('2', 'Mouse', 'Wireless mouse', 25, 50);

      await repository.save(product1);
      await repository.save(product2);

      const allProducts = await repository.findAll();
      expect(allProducts).toHaveLength(2);
    });
  });

  describe('findById', () => {
    it('should retrieve an existing product by id', async () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      await repository.save(product);

      const foundProduct = await repository.findById('1');

      expect(foundProduct).not.toBeNull();
      expect(foundProduct?.id).toBe('1');
      expect(foundProduct?.name).toBe('Laptop');
      expect(foundProduct?.price).toBe(1200);
    });

    it('should return null when product does not exist', async () => {
      const foundProduct = await repository.findById('999');

      expect(foundProduct).toBeNull();
    });

    it('should retrieve correct product when multiple products exist', async () => {
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      const product2 = Product.create('2', 'Mouse', 'Wireless mouse', 25, 50);
      const product3 = Product.create('3', 'Keyboard', 'Mechanical keyboard', 150, 30);

      await repository.save(product1);
      await repository.save(product2);
      await repository.save(product3);

      const foundProduct = await repository.findById('2');

      expect(foundProduct?.name).toBe('Mouse');
      expect(foundProduct?.price).toBe(25);
    });
  });

  describe('update', () => {
    it('should update an existing product', async () => {
      const product = Product.create('1', 'Laptop', 'Old description', 1200, 10);
      await repository.save(product);

      product.updateDescription('New description');
      product.changePrice(1500);

      const updatedProduct = await repository.update(product);

      expect(updatedProduct.description).toBe('New description');
      expect(updatedProduct.price).toBe(1500);

      // Verify persistence
      const retrievedProduct = await repository.findById('1');
      expect(retrievedProduct?.description).toBe('New description');
      expect(retrievedProduct?.price).toBe(1500);
    });

    it('should throw error when updating non-existent product', async () => {
      const product = Product.create('999', 'Product', 'Description', 100, 5);

      await expect(repository.update(product)).rejects.toThrow(
        'Product with id 999 not found'
      );
    });

    it('should update product stock correctly', async () => {
      const product = Product.create('1', 'Mouse', 'Wireless mouse', 25, 50);
      await repository.save(product);

      product.adjustStock(-20); // Reduce stock by 20

      await repository.update(product);

      const retrievedProduct = await repository.findById('1');
      expect(retrievedProduct?.stock).toBe(30);
    });
  });

  describe('delete', () => {
    it('should delete an existing product', async () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      await repository.save(product);

      await repository.delete('1');

      const foundProduct = await repository.findById('1');
      expect(foundProduct).toBeNull();
    });

    it('should throw error when deleting non-existent product', async () => {
      await expect(repository.delete('999')).rejects.toThrow(
        'Product with id 999 not found'
      );
    });

    it('should delete correct product when multiple exist', async () => {
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      const product2 = Product.create('2', 'Mouse', 'Wireless mouse', 25, 50);
      const product3 = Product.create('3', 'Keyboard', 'Mechanical keyboard', 150, 30);

      await repository.save(product1);
      await repository.save(product2);
      await repository.save(product3);

      await repository.delete('2');

      const allProducts = await repository.findAll();
      expect(allProducts).toHaveLength(2);
      expect(allProducts.find(p => p.id === '2')).toBeUndefined();
      expect(allProducts.find(p => p.id === '1')).toBeDefined();
      expect(allProducts.find(p => p.id === '3')).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return empty array when no products exist', async () => {
      const products = await repository.findAll();

      expect(products).toEqual([]);
      expect(products).toHaveLength(0);
    });

    it('should return all saved products', async () => {
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      const product2 = Product.create('2', 'Mouse', 'Wireless mouse', 25, 50);
      const product3 = Product.create('3', 'Keyboard', 'Mechanical keyboard', 150, 30);

      await repository.save(product1);
      await repository.save(product2);
      await repository.save(product3);

      const products = await repository.findAll();

      expect(products).toHaveLength(3);
      expect(products.map(p => p.id)).toContain('1');
      expect(products.map(p => p.id)).toContain('2');
      expect(products.map(p => p.id)).toContain('3');
    });

    it('should return array with single product', async () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      await repository.save(product);

      const products = await repository.findAll();

      expect(products).toHaveLength(1);
      expect(products[0].id).toBe('1');
    });

    it('should reflect deletions in findAll', async () => {
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      const product2 = Product.create('2', 'Mouse', 'Wireless mouse', 25, 50);

      await repository.save(product1);
      await repository.save(product2);
      await repository.delete('1');

      const products = await repository.findAll();

      expect(products).toHaveLength(1);
      expect(products[0].id).toBe('2');
    });
  });

  describe('CRUD Integration Flow', () => {
    it('should complete full CRUD cycle successfully', async () => {
      // Create
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      await repository.save(product);

      // Read
      let foundProduct = await repository.findById('1');
      expect(foundProduct).not.toBeNull();
      expect(foundProduct?.name).toBe('Laptop');

      // Update
      foundProduct!.updateName('Gaming Laptop');
      foundProduct!.changePrice(1500);
      await repository.update(foundProduct!);

      // Verify Update
      foundProduct = await repository.findById('1');
      expect(foundProduct?.name).toBe('Gaming Laptop');
      expect(foundProduct?.price).toBe(1500);

      // Delete
      await repository.delete('1');

      // Verify Deletion
      foundProduct = await repository.findById('1');
      expect(foundProduct).toBeNull();
    });

    it('should handle multiple products independently', async () => {
      // Create multiple products
      const product1 = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      const product2 = Product.create('2', 'Mouse', 'Wireless mouse', 25, 50);
      await repository.save(product1);
      await repository.save(product2);

      // Update one product
      product1.changePrice(1500);
      await repository.update(product1);

      // Verify other product is unchanged
      const retrievedProduct2 = await repository.findById('2');
      expect(retrievedProduct2?.price).toBe(25);

      // Delete one product
      await repository.delete('1');

      // Verify other product still exists
      const allProducts = await repository.findAll();
      expect(allProducts).toHaveLength(1);
      expect(allProducts[0].id).toBe('2');
    });
  });

  describe('Edge Cases', () => {
    it('should handle products with zero stock', async () => {
      const product = Product.create('1', 'Product', 'Description', 100, 0);
      await repository.save(product);

      const foundProduct = await repository.findById('1');
      expect(foundProduct?.stock).toBe(0);
    });

    it('should handle products with very high prices', async () => {
      const product = Product.create('1', 'Expensive Item', 'Description', 999999.99, 1);
      await repository.save(product);

      const foundProduct = await repository.findById('1');
      expect(foundProduct?.price).toBe(999999.99);
    });

    it('should clear repository correctly', async () => {
      const product1 = Product.create('1', 'Product 1', 'Description', 100, 10);
      const product2 = Product.create('2', 'Product 2', 'Description', 200, 20);
      await repository.save(product1);
      await repository.save(product2);

      repository.clear();

      const allProducts = await repository.findAll();
      expect(allProducts).toHaveLength(0);
    });
  });
});
