// Domain Entity: Product
export class Product {
  private constructor(
    public readonly id: string,
    private _name: string,
    private _description: string,
    private _price: number,
    private _stock: number
  ) {
    this.validateName(_name);
    this.validatePrice(_price);
    this.validateStock(_stock);
  }

  // Factory method to create a new Product
  static create(
    id: string,
    name: string,
    description: string,
    price: number,
    stock: number
  ): Product {
    return new Product(id, name, description, price, stock);
  }

  // Getters
  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get price(): number {
    return this._price;
  }

  get stock(): number {
    return this._stock;
  }

  // Business rule validations
  private validateName(name: string): void {
    if (!name || name.trim() === '') {
      throw new Error('Product name cannot be empty');
    }
  }

  private validatePrice(price: number): void {
    if (price <= 0) {
      throw new Error('Product price must be strictly positive');
    }
  }

  private validateStock(stock: number): void {
    if (stock < 0) {
      throw new Error('Product stock must be greater than or equal to zero');
    }
  }

  // Business methods
  updateName(newName: string): void {
    this.validateName(newName);
    this._name = newName;
  }

  updateDescription(newDescription: string): void {
    this._description = newDescription;
  }

  changePrice(newPrice: number): void {
    this.validatePrice(newPrice);
    this._price = newPrice;
  }

  adjustStock(quantity: number): void {
    const newStock = this._stock + quantity;
    this.validateStock(newStock);
    this._stock = newStock;
  }

  // Helper method to create a copy with updated values
  toPlainObject() {
    return {
      id: this.id,
      name: this._name,
      description: this._description,
      price: this._price,
      stock: this._stock
    };
  }
}
