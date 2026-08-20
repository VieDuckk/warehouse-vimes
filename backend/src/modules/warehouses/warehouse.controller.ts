import { NextFunction, Request, Response } from "express";
import { WarehouseService } from "./warehouse.service";
import { CreateWarehouseSchema } from "./warehouse.types";

export class WarehouseController {
  constructor(private readonly warehouseService: WarehouseService) {}

  findAll = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const warehouses = await this.warehouseService.findAll();
      res.json({
        success: true,
        data: warehouses,
      });
    } catch (error) {
      next(error);
    }
  };

  findById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const warehouse = await this.warehouseService.findById(id);
      res.json({
        success: true,
        data: warehouse,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = CreateWarehouseSchema.parse(req.body);
      const warehouse = await this.warehouseService.create(input);
      res.status(201).json({
        success: true,
        data: warehouse,
      });
    } catch (error) {
      next(error);
    }
  };
}
