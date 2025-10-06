import { UpdateProductUseCase } from '../../domain/usecases/UpdateProductUseCase';
import { ProductRepository } from '../../domain/ports/ProductRepository';
import { ProductOutputPort } from '../../domain/ports/ProductOutputPort';
import { Product } from '../../domain/entities/Product';

describe('UpdateProductUseCase', () => {
  let useCase: UpdateProductUseCase;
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

    useCase = new UpdateProductUseCase(mockRepository, mockOutputPort);
  });

  describe('Successful Product Update', () => {
    it('should update product name successfully', async () => {
      const product = Product.create('1', 'Old Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.update.mockResolvedValue(product);

      await useCase.execute({ id: '1', name: 'New Name' });

      expect(mockRepository.findById).toHaveBeenCalledWith('1');
      expect(product.name).toBe('New Name');
      expect(mockRepository.update).toHaveBeenCalledWith(product);
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(product);
    });

    it('should update product description successfully', async () => {
      const product = Product.create('1', 'Name', 'Old Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.update.mockResolvedValue(product);

      await useCase.execute({ id: '1', description: 'New Description' });

      expect(product.description).toBe('New Description');
      expect(mockRepository.update).toHaveBeenCalledWith(product);
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(product);
    });

    it('should update product price successfully', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.update.mockResolvedValue(product);

      await useCase.execute({ id: '1', price: 150 });

      expect(product.price).toBe(150);
      expect(mockRepository.update).toHaveBeenCalledWith(product);
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(product);
    });

    it('should update product stock successfully', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.update.mockResolvedValue(product);

      await useCase.execute({ id: '1', stock: 20 });

      expect(product.stock).toBe(20);
      expect(mockRepository.update).toHaveBeenCalledWith(product);
      expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(product);
    });

    it('should update multiple fields at once', async () => {
      const product = Product.create('1', 'Old Name', 'Old Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.update.mockResolvedValue(product);

      await useCase.execute({
        id: '1',
        name: 'New Name',
        description: 'New Description',
        price: 200,
        stock: 25
      });

      expect(product.name).toBe('New Name');
      expect(product.description).toBe('New Description');
      expect(product.price).toBe(200);
      expect(product.stock).toBe(25);
      expect(mockRepository.update).toHaveBeenCalledWith(product);
    });

    it('should update stock to zero', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      mockRepository.update.mockResolvedValue(product);

      await useCase.execute({ id: '1', stock: 0 });

      expect(product.stock).toBe(0);
      expect(mockRepository.update).toHaveBeenCalledWith(product);
    });
  });

  describe('Product Not Found', () => {
    it('should present error when product does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await useCase.execute({ id: '999', name: 'New Name' });

      expect(mockRepository.findById).toHaveBeenCalledWith('999');
      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product with id 999 not found'
        })
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });
  });

  describe('Invalid Update Data', () => {
    it('should present error when updating to empty name', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);

      await useCase.execute({ id: '1', name: '' });

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product name cannot be empty'
        })
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should present error when updating to negative price', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);

      await useCase.execute({ id: '1', price: -50 });

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product price must be strictly positive'
        })
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should present error when updating to zero price', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);

      await useCase.execute({ id: '1', price: 0 });

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product price must be strictly positive'
        })
      );
    });

    it('should present error when updating to negative stock', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);

      await useCase.execute({ id: '1', stock: -5 });

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Product stock must be greater than or equal to zero'
        })
      );
    });
  });

  describe('Repository Failures', () => {
    it('should present error when repository update fails', async () => {
      const product = Product.create('1', 'Name', 'Description', 100, 10);
      mockRepository.findById.mockResolvedValue(product);
      
      const repositoryError = new Error('Database connection failed');
      mockRepository.update.mockRejectedValue(repositoryError);

      await useCase.execute({ id: '1', name: 'New Name' });

      expect(mockOutputPort.presentError).toHaveBeenCalledWith(repositoryError);
      expect(mockOutputPort.presentProduct).not.toHaveBeenCalled();
    });
  });
});
