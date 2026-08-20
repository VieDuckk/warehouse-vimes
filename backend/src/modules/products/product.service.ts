import { AppError } from "../../errors/app-error";
import { ProductRepository } from "./product.repository";
import { CreateProductInput, Product } from "./product.types";

export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {}

  async findAll(): Promise<Product[]> {
    return this.productRepository.findAll();
  }

  async findById(id: number): Promise<Product> {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new AppError(404, "Product not found");
    }

    return product;
  }

  async create(input: CreateProductInput): Promise<Product> {
    const existing = await this.productRepository.findByCode(input.code);

    if (existing) {
      throw new AppError(409, "Product code already exists");
    }

    return this.productRepository.create(input);
  }
}
