import { CreateProductUseCase } from '../../domain/usecases/CreateProductUseCase';
import { ProductRepository } from '../../domain/ports/ProductRepository';
import { ProductOutputPort } from '../../domain/ports/ProductOutputPort';
import { Product } from '../../domain/entities/Product';

describe('CreateProductUseCase', () => {
  let useCase: CreateProductUseCase;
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

    useCase = new CreateProductUseCase(mockRepository, mockOutputPort);
  });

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
    expect(mockOutputPort.presentProduct).toHaveBeenCalledWith(expectedProduct);
  });
});
