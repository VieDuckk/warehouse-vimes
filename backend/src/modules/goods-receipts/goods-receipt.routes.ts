import { Router } from "express";

import { GoodsReceiptRepository } from "./goods-receipt.repository";
import { GoodsReceiptService } from "./goods-receipt.service";
import { GoodsReceiptController } from "./goods-receipt.controller";

import { ProductRepository } from "../products/product.repository";
import { SupplierRepository } from "../suppliers/supplier.repository";
import { WarehouseRepository } from "../warehouses/warehouse.repository";
import { validateId } from "../../middlewares/validate";

const router = Router();

const goodsReceiptRepository = new GoodsReceiptRepository();

const productRepository = new ProductRepository();

const supplierRepository = new SupplierRepository();

const warehouseRepository = new WarehouseRepository();

const goodsReceiptService = new GoodsReceiptService(
  goodsReceiptRepository,
  productRepository,
  warehouseRepository,
  supplierRepository,
);

const goodsReceiptController = new GoodsReceiptController(goodsReceiptService);

router.get("/", goodsReceiptController.getAll.bind(goodsReceiptController));

router.get(
  "/:id",
  validateId,
  goodsReceiptController.getById.bind(goodsReceiptController),
);

router.post("/", goodsReceiptController.create.bind(goodsReceiptController));

export default router;
