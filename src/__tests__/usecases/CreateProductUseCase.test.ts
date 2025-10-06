import { CreateProductUseCase } from '../../domain/usecases/CreateProductUseCase';
import { ProductRepository } from '../../domain/ports/ProductRepository';
import { ProductOutputPort } from '../../domain/ports/ProductOutputPort';
import { Product } from '../../domain/entities/Product';

describe('CreateProductUseCase', () => {
  let useCase: CreateProductUseCase;
  let mockRepository: jest.Mocked<ProductRepository>;
  let mockOutputPort: jest.Mocked<ProductOutputPort>;

  beforeEach(() => {
    // Create mocks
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

    useCase = new CreateProductUseCase(mockRepository, mockOutputPort);
  });

  describe('Successful Product Creation', () => {
    it('should create a product successfully', async () => {
      const request = {
        id: '1',
        name: 'Laptop',
        description: 'High-end laptop',
        price: 1200,
        stock: 10
      };

      const expectedProduct = Product.create(
        request.id,
        request.name,
        request.description,
        request.price,
        request.stock
      );

      mockRepository.save.mockResolvedValue(expectedProduct);

      await useCase.execute(request);

      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: request.id,
          name: request.name,
          description: request.description,
          price: request.price,
          stock: request.stock
        })
      );
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(expectedProduct);
      expect(mockOutputPort.presentError).not.toHaveBeenCalled();
    });

    it('should create a product with zero stock', async () => {
      const request = {
        id: '2',
        name: 'Mouse',
        description: 'Wireless mouse',
        price: 25,
        stock: 0
      };

      const expectedProduct = Product.create(
        request.id,
        request.name,
        request.description,
        request.price,
        request.stock
      );

      mockRepository.save.mockResolvedValue(expectedProduct);

      await useCase.execute(request);

      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(expectedProduct);
    });
  });

  describe('Product Creation Failures', () => {
    it('should present error when product name is empty', async () => {
      const request = {
        id: '1',
        name: '',
        description: 'Description',
        price: 100,
        stock: 5
      };

      await useCase.execute(request);

      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product name cannot be empty'
        })
      );
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });

    it('should present error when product price is negative', async () => {
      const request = {
        id: '1',
        name: 'Product',
        description: 'Description',
        price: -10,
        stock: 5
      };

      await useCase.execute(request);

      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product price must be strictly positive'
        })
      );
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });

    it('should present error when product price is zero', async () => {
      const request = {
        id: '1',
        name: 'Product',
        description: 'Description',
        price: 0,
        stock: 5
      };

      await useCase.execute(request);

      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product price must be strictly positive'
        })
      );
    });

    it('should present error when product stock is negative', async () => {
      const request = {
        id: '1',
        name: 'Product',
        description: 'Description',
        price: 100,
        stock: -5
      };

      await useCase.execute(request);

      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product stock must be greater than or equal to zero'
        })
      );
    });

    it('should present error when repository save fails', async () => {
      const request = {
        id: '1',
        name: 'Product',
        description: 'Description',
        price: 100,
        stock: 5
      };

      const repositoryError = new Error('Database connection failed');
      mockRepository.save.mockRejectedValue(repositoryError);

      await useCase.execute(request);

      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(repositoryError);
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });
  });
});
