import { Request, Response } from "express";
import { ProductService } from "./product.service";

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  getAll = async (_req: Request, res: Response) => {
    const products = await this.productService.findAll();

    res.json({
      success: true,
      data: products,
    });
  };

  getById = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    const product = await this.productService.findById(id);

    res.json({
      success: true,
      data: product,
    });
  };

  create = async (req: Request, res: Response) => {
    const product = await this.productService.create(req.body);

    res.status(201).json({
      success: true,
      data: product,
    });
  };
}
