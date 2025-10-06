import { DeleteProductUseCase } from '../../domain/usecases/DeleteProductUseCase';
import { ProductRepository } from '../../domain/ports/ProductRepository';
import { ProductOutputPort } from '../../domain/ports/ProductOutputPort';
import { Product } from '../../domain/entities/Product';

describe('DeleteProductUseCase', () => {
  let useCase: DeleteProductUseCase;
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

    useCase = new DeleteProductUseCase(mockRepository, mockOutputPort);
  });

  describe('Successful Product Deletion', () => {
    it('should delete an existing product successfully', async () => {
      const product = Product.create('1', 'Laptop', 'High-end laptop', 1200, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.delete.mockResolvedValue(undefined);

      await useCase.execute('1');

      expect(mockRepository.findById).toHaveBeenCalledWith('1');
      expect(mockRepository.delete).toHaveBeenCalledWith('1');
      expect(mockOutputPort.presentSuccess).toHaveBeenCalledWith(
        'Product with id 1 deleted successfully'
      );
      expect(mockOutputPort.presentError).not.toHaveBeenCalled();
    });

    it('should call repository delete with correct id', async () => {
      const product = Product.create('abc-123', 'Product', 'Description', 100, 5);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.delete.mockResolvedValue(undefined);

      await useCase.execute('abc-123');

      expect(mockRepository.delete).toHaveBeenCalledWith('abc-123');
      expect(mockOutputPort.presentSuccess).toHaveBeenCalledWith(
        'Product with id abc-123 deleted successfully'
      );
    });
  });

  describe('Product Not Found', () => {
    it('should present error when product does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await useCase.execute('999');

      expect(mockRepository.findById).toHaveBeenCalledWith('999');
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product with id 999 not found'
        })
      );
      expect(mockRepository.delete).not.toHaveBeenCalled();
      expect(mockOutputPort.presentSuccess).not.toHaveBeenCalled();
    });

    it('should not call delete when product is not found', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await useCase.execute('non-existent');

      expect(mockRepository.delete).not.toHaveBeenCalled();
    });
  });

  describe('Repository Failures', () => {
    it('should present error when findById fails', async () => {
      const repositoryError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repositoryError);

      await useCase.execute('1');

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(repositoryError);
      expect(mockRepository.delete).not.toHaveBeenCalled();
      expect(mockOutputPort.presentSuccess).not.toHaveBeenCalled();
    });

    it('should present error when delete operation fails', async () => {
      const product = Product.create('1', 'Product', 'Description', 100, 5);
      mockRepository.findById.mockResolvedValue(product);
      
      const repositoryError = new Error('Delete operation failed');
      mockRepository.delete.mockRejectedValue(repositoryError);

      await useCase.execute('1');

      expect(mockRepository.findById).toHaveBeenCalledWith('1');
      expect(mockRepository.delete).toHaveBeenCalledWith('1');
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(repositoryError);
      expect(mockOutputPort.presentSuccess).not.toHaveBeenCalled();
    });
  });
});
