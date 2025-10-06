import { Product } from '../../domain/entities/Product';

describe('Product Entity', () => {
  describe('Product Creation', () => {
    it('should create a valid product with correct attributes', () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);

      expect(product.id).toBe('1');
      expect(product.name).toBe('Laptop');
      expect(product.description).toBe('High-end laptop');
      expect(product.price).toBe(1200);
      expect(product.stock).toBe(10);
    });

    it('should throw error when creating product with empty name', () => {
      expect(() => {
        Product.create('1', '', 'Description', 100, 5);
      }).toThrow('Product name cannot be empty');
    });

    it('should throw error when creating product with negative price', () => {
      expect(() => {
        Product.create('1', 'Product', 'Description', -10, 5);
      }).toThrow('Product price must be strictly positive');
    });
  });

  describe('Update Methods', () => {
    it('should update product name successfully', () => {
      const product = Product.create('1', 'Original Name', 'Description', 100, 10);
      product.updateName('New Name');
      expect(product.name).toBe('New Name');
    });

    it('should change product price successfully', () => {
      const product = Product.create('1', 'Product', 'Description', 100, 10);
      product.changePrice(150);
      expect(product.price).toBe(150);
    });

    it('should adjust stock successfully', () => {
      const product = Product.create('1', 'Product', 'Description', 100, 10);
      product.adjustStock(5);
      expect(product.stock).toBe(15);
    });
  });
});
