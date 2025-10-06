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

    it('should throw error when creating product with whitespace-only name', () => {
      expect(() => {
        Product.create('1', '   ', 'Description', 100, 5);
      }).toThrow('Product name cannot be empty');
    });

    it('should throw error when creating product with negative price', () => {
      expect(() => {
        Product.create('1', 'Product', 'Description', -10, 5);
      }).toThrow('Product price must be strictly positive');
    });

    it('should throw error when creating product with zero price', () => {
      expect(() => {
        Product.create('1', 'Product', 'Description', 0, 5);
      }).toThrow('Product price must be strictly positive');
    });

    it('should throw error when creating product with negative stock', () => {
      expect(() => {
        Product.create('1', 'Product', 'Description', 100, -1);
      }).toThrow('Product stock must be greater than or equal to zero');
    });

    it('should create product with zero stock', () => {
      const product = Product.create('1', 'Product', 'Description', 100, 0);
      expect(product.stock).toBe(0);
    });
  });

  describe('updateName', () => {
    let product: Product;

    beforeEach(() => {
      product = Product.create('1', 'Original Name', 'Description', 100, 10);
    });

    it('should update product name successfully', () => {
      product.updateName('New Name');
      expect(product.name).toBe('New Name');
    });

    it('should throw error when updating to empty name', () => {
      expect(() => {
        product.updateName('');
      }).toThrow('Product name cannot be empty');
    });

    it('should throw error when updating to whitespace-only name', () => {
      expect(() => {
        product.updateName('   ');
      }).toThrow('Product name cannot be empty');
    });

    it('should keep original name after failed update', () => {
      try {
        product.updateName('');
      } catch (e) {
        // Expected error
      }
      expect(product.name).toBe('Original Name');
    });
  });

  describe('updateDescription', () => {
    let product: Product;

    beforeEach(() => {
      product = Product.create('1', 'Product', 'Original Description', 100, 10);
    });

    it('should update product description successfully', () => {
      product.updateDescription('New Description');
      expect(product.description).toBe('New Description');
    });

    it('should allow empty description', () => {
      product.updateDescription('');
      expect(product.description).toBe('');
    });
  });

  describe('changePrice', () => {
    let product: Product;

    beforeEach(() => {
      product = Product.create('1', 'Product', 'Description', 100, 10);
    });

    it('should change product price successfully', () => {
      product.changePrice(150);
      expect(product.price).toBe(150);
    });

    it('should throw error when changing to negative price', () => {
      expect(() => {
        product.changePrice(-50);
      }).toThrow('Product price must be strictly positive');
    });

    it('should throw error when changing to zero price', () => {
      expect(() => {
        product.changePrice(0);
      }).toThrow('Product price must be strictly positive');
    });

    it('should keep original price after failed update', () => {
      try {
        product.changePrice(-50);
      } catch (e) {
        // Expected error
      }
      expect(product.price).toBe(100);
    });
  });

  describe('adjustStock', () => {
    let product: Product;

    beforeEach(() => {
      product = Product.create('1', 'Product', 'Description', 100, 10);
    });

    it('should increase stock successfully', () => {
      product.adjustStock(5);
      expect(product.stock).toBe(15);
    });

    it('should decrease stock successfully', () => {
      product.adjustStock(-5);
      expect(product.stock).toBe(5);
    });

    it('should allow stock to become zero', () => {
      product.adjustStock(-10);
      expect(product.stock).toBe(0);
    });

    it('should throw error when adjustment results in negative stock', () => {
      expect(() => {
        product.adjustStock(-15);
      }).toThrow('Product stock must be greater than or equal to zero');
    });

    it('should keep original stock after failed adjustment', () => {
      try {
        product.adjustStock(-15);
      } catch (e) {
        // Expected error
      }
      expect(product.stock).toBe(10);
    });

    it('should handle multiple adjustments correctly', () => {
      product.adjustStock(5);  // 15
      product.adjustStock(10); // 25
      product.adjustStock(-5); // 20
      expect(product.stock).toBe(20);
    });
  });

  describe('toPlainObject', () => {
    it('should return plain object with all properties', () => {
      const product = Product.create('1', 'Product', 'Description', 100, 10);
      const plainObject = product.toPlainObject();

      expect(plainObject).toEqual({
        id: '1',
        name: 'Product',
        description: 'Description',
        price: 100,
        stock: 10
      });
    });
  });
});
