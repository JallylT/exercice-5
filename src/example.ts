import { Product } from './domain/entities/Product';
import { CreateProductUseCase } from './domain/usecases/CreateProductUseCase';
import { GetProductByIdUseCase } from './domain/usecases/GetProductByIdUseCase';
import { UpdateProductUseCase } from './domain/usecases/UpdateProductUseCase';
import { DeleteProductUseCase } from './domain/usecases/DeleteProductUseCase';
import { GetAllProductsUseCase } from './domain/usecases/GetAllProductsUseCase';
import { InMemoryProductRepository } from './infrastructure/adapters/InMemoryProductRepository';
import { ProductOutputPort } from './domain/ports/ProductOutputPort';

// Simple console output adapter
class ConsoleOutputAdapter implements ProductOutputPort {
  presentProduct(product: Product): void {
    console.log('✅ Product:', {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock
    });
  }

  presentProducts(products: Product[]): void {
    console.log(`✅ Found ${products.length} products:`);
    products.forEach(p => {
      console.log(`  - ${p.name} (ID: ${p.id}) - $${p.price} - Stock: ${p.stock}`);
    });
  }

  presentError(error: Error): void {
    console.error('❌ Error:', error.message);
  }

  presentSuccess(message: string): void {
    console.log('✅', message);
  }
}

// Main example function
async function main() {
  console.log('🚀 Clean Architecture - Product Catalog Example\n');

  // Setup
  const repository = new InMemoryProductRepository();
  const outputPort = new ConsoleOutputAdapter();

  // Initialize use cases
  const createProduct = new CreateProductUseCase(repository, outputPort);
  const getProductById = new GetProductByIdUseCase(repository, outputPort);
  const updateProduct = new UpdateProductUseCase(repository, outputPort);
  const deleteProduct = new DeleteProductUseCase(repository, outputPort);
  const getAllProducts = new GetAllProductsUseCase(repository, outputPort);

  // Example 1: Create products
  console.log('📝 Example 1: Creating products\n');
  
  await createProduct.execute({
    id: '1',
    name: 'MacBook Pro',
    description: 'High-performance laptop for professionals',
    price: 2499.99,
    stock: 15
  });

  await createProduct.execute({
    id: '2',
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    price: 49.99,
    stock: 100
  });

  await createProduct.execute({
    id: '3',
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical keyboard with Cherry MX switches',
    price: 149.99,
    stock: 50
  });

  // Example 2: Get all products
  console.log('\n📋 Example 2: Getting all products\n');
  await getAllProducts.execute();

  // Example 3: Get product by ID
  console.log('\n🔍 Example 3: Getting product by ID\n');
  await getProductById.execute('1');

  // Example 4: Update product
  console.log('\n✏️  Example 4: Updating product\n');
  await updateProduct.execute({
    id: '2',
    name: 'Premium Wireless Mouse',
    price: 59.99,
    stock: 90
  });

  // Example 5: Product not found error
  console.log('\n❌ Example 5: Handling errors (Product not found)\n');
  await getProductById.execute('999');

  // Example 6: Business rule violation
  console.log('\n❌ Example 6: Handling errors (Invalid price)\n');
  await createProduct.execute({
    id: '4',
    name: 'Invalid Product',
    description: 'This should fail',
    price: -10, // Invalid price
    stock: 5
  });

  // Example 7: Delete product
  console.log('\n🗑️  Example 7: Deleting product\n');
  await deleteProduct.execute('3');

  // Example 8: Final list
  console.log('\n📋 Example 8: Final product list\n');
  await getAllProducts.execute();

  console.log('\n✨ Example completed!\n');
}

// Run the example
if (require.main === module) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { main };
