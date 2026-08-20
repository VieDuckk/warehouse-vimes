import { Request, Response, NextFunction } from "express";

import { GoodsReceiptService } from "./goods-receipt.service";
import {
  CreateGoodsReceiptSchema,
  GoodsReceiptListQuerySchema,
} from "./goods-receipt.types";

export class GoodsReceiptController {
  constructor(private readonly goodsReceiptService: GoodsReceiptService) {}

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);

      const receipt = await this.goodsReceiptService.findById(id);

      return res.status(200).json({
        success: true,
        data: receipt,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = GoodsReceiptListQuerySchema.parse(req.query);

      const result = await this.goodsReceiptService.findAll(query);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate request body
      const input = CreateGoodsReceiptSchema.parse(req.body);

      // Call service
      const receipt = await this.goodsReceiptService.create(input);

      return res.status(201).json({
        success: true,
        data: receipt,
      });
    } catch (error) {
      next(error);
    }
  }
}
