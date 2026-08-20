import { AppError } from "../../errors/app-error";
import { SupplierRepository } from "./supplier.repository";
import { CreateSupplierInput, Supplier } from "./supplier.types";

export class SupplierService {
  constructor(private readonly supplierRepository: SupplierRepository) {}

  async findAll(): Promise<Supplier[]> {
    return this.supplierRepository.findAll();
  }

  async findById(id: number): Promise<Supplier> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new AppError(404, "Supplier not found");
    }
    return supplier;
  }

  async create(input: CreateSupplierInput): Promise<Supplier> {
    return this.supplierRepository.create(input);
  }
}
