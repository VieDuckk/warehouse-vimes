import { Request, Response, NextFunction } from "express";

import { InventoryQuerySchema } from "./inventory.types";
import { InventoryService } from "./inventory.service";

export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = InventoryQuerySchema.parse(req.query);

      const result = await this.inventoryService.findAll(query);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
}
