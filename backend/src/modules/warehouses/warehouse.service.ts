import { AppError } from "../../errors/app-error";
import { WarehouseRepository } from "./warehouse.repository";
import { CreateWarehouseInput, Warehouse } from "./warehouse.types";

export class WarehouseService {
  constructor(private readonly warehouseRepository: WarehouseRepository) {}

  async findAll(): Promise<Warehouse[]> {
    return this.warehouseRepository.findAll();
  }

  async findById(id: number): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository.findById(id);
    if (!warehouse) {
      throw new AppError(404, "Warehouse not found");
    }
    return warehouse;
  }

  async create(input: CreateWarehouseInput): Promise<Warehouse> {
    const existing = await this.warehouseRepository.findByCode(input.code);
    if (existing) {
      throw new AppError(409, "Warehouse code already exists");
    }
    return this.warehouseRepository.create(input);
  }
}
