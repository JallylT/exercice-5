import { GetAllProductsUseCase } from '../../domain/usecases/GetAllProductsUseCase';
import { ProductRepository } from '../../domain/ports/ProductRepository';
import { ProductOutputPort } from '../../domain/ports/ProductOutputPort';
import { Product } from '../../domain/entities/Product';

describe('GetAllProductsUseCase', () => {
  let useCase: GetAllProductsUseCase;
  let mockRepository: jest.Mocked<ProductRepository>;
  let mockOutputPort: jest.Mocked<ProductOutputPort>;

  beforeEach(() => {
    mockRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findAll: jest.fn()
    };

    mockOutputPort = {
      presentProduct: jest.fn(),
      presentProducts: jest.fn(),
      presentError: jest.fn(),
      presentSuccess: jest.fn()
    };

    useCase = new GetAllProductsUseCase(mockRepository, mockOutputPort);
  });

  describe('Successful Products Retrieval', () => {
    it('should retrieve all products successfully', async () => {
      const products = [
        Product.create('1', 'Laptop', 'High-end laptop', 1200, 10),
        Product.create('2', 'Mouse', 'Wireless mouse', 25, 50),
        Product.create('3', 'Keyboard', 'Mechanical keyboard', 150, 30)
      ];

      mockRepository.findAll.mockResolvedValue(products);

      await useCase.execute();

      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
      expect(mockOutputPort.presentProducts).toHaveBeenCalledWith(products);
      expect(mockOutputPort.presentError).not.toHaveBeenCalled();
    });

    it('should return empty array when no products exist', async () => {
      mockRepository.findAll.mockResolvedValue([]);

      await useCase.execute();

      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
      expect(mockOutputPort.presentProducts).toHaveBeenCalledWith([]);
      expect(mockOutputPort.presentError).not.toHaveBeenCalled();
    });

    it('should retrieve single product in array', async () => {
      const products = [
        Product.create('1', 'Laptop', 'High-end laptop', 1200, 10)
      ];

      mockRepository.findAll.mockResolvedValue(products);

      await useCase.execute();

      expect(mockOutputPort.presentProducts).toHaveBeenCalledWith(products);
      expect(products).toHaveLength(1);
    });

    it('should retrieve products with different stock levels', async () => {
      const products = [
        Product.create('1', 'Product A', 'Description', 100, 0),
        Product.create('2', 'Product B', 'Description', 200, 10),
        Product.create('3', 'Product C', 'Description', 300, 100)
      ];

      mockRepository.findAll.mockResolvedValue(products);

      await useCase.execute();

      expect(mockOutputPort.presentProducts).toHaveBeenCalledWith(products);
    });
  });

  describe('Repository Failures', () => {
    it('should present error when repository throws error', async () => {
      const repositoryError = new Error('Database connection failed');
      mockRepository.findAll.mockRejectedValue(repositoryError);

      await useCase.execute();

      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(repositoryError);
      expect(mockOutputPort.presentProducts).not.toHaveBeenCalled();
    });

    it('should handle network timeout errors', async () => {
      const networkError = new Error('Network timeout');
      mockRepository.findAll.mockRejectedValue(networkError);

      await useCase.execute();

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(networkError);
    });
  });
});
