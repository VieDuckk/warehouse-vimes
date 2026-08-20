import { NextFunction, Request, Response } from "express";
import { SupplierService } from "./supplier.service";
import { CreateSupplierSchema } from "./supplier.types";

export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  findAll = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const suppliers = await this.supplierService.findAll();
      res.json({
        success: true,
        data: suppliers,
      });
    } catch (error) {
      next(error);
    }
  };

  findById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const supplier = await this.supplierService.findById(id);
      res.json({
        success: true,
        data: supplier,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = CreateSupplierSchema.parse(req.body);
      const supplier = await this.supplierService.create(input);
      res.status(201).json({
        success: true,
        data: supplier,
      });
    } catch (error) {
      next(error);
    }
  };
}
