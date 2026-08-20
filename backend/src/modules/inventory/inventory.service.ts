import { InventoryRepository } from "./inventory.repository";
import { InventoryQuery } from "../../types";

export class InventoryService {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  async findAll(query: InventoryQuery) {
    const { page = 1, limit = 10 } = query;

    const { data, total } = await this.inventoryRepository.findAll(query);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
