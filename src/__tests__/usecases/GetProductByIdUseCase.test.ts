import { GetProductByIdUseCase } from '../../domain/usecases/GetProductByIdUseCase';
import { ProductRepository } from '../../domain/ports/ProductRepository';
import { ProductOutputPort } from '../../domain/ports/ProductOutputPort';
import { Product } from '../../domain/entities/Product';

describe('GetProductByIdUseCase', () => {
  let useCase: GetProductByIdUseCase;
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

    useCase = new GetProductByIdUseCase(mockRepository, mockOutputPort);
  });

  describe('Successful Product Retrieval', () => {
    it('should retrieve an existing product successfully', async () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      mockRepository.findById.mockResolvedValue(product);

      await useCase.execute('1');

      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith('1');
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(product);
      expect(mockOutputPort.presentError).not.toHaveBeenCalled();
    });

    it('should retrieve product with zero stock', async () => {
      const product = Product.create('2', 'Mouse', 'Wireless mouse', 25, 0);
      mockRepository.findById.mockResolvedValue(product);

      await useCase.execute('2');

      expect(mockRepository.findById).toHaveBeenCalledWith('2');
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(product);
    });
  });

  describe('Product Not Found', () => {
    it('should present error when product does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await useCase.execute('999');

      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith('999');
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product with id 999 not found'
        })
      );
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });

    it('should present error with correct message for different product id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await useCase.execute('abc-123');

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product with id abc-123 not found'
        })
      );
    });
  });

  describe('Repository Failures', () => {
    it('should present error when repository throws error', async () => {
      const repositoryError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repositoryError);

      await useCase.execute('1');

      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(repositoryError);
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });
  });
});
