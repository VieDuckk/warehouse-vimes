import express from "express";
import cors from "cors";

import productRoutes from "./modules/products/product.routes";
import warehouseRoutes from "./modules/warehouses/warehouse.routes";
import supplierRoutes from "./modules/suppliers/supplier.routes";
import goodsReceiptRoutes from "./modules/goods-receipts/goods-receipt.routes";
import inventoryRoutes from "./modules/inventory/inventory.routes";
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Warehouse API is running",
  });
});

app.use("/api/products", productRoutes);
app.use("/api/warehouses", warehouseRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/goods-receipts", goodsReceiptRoutes);
app.use("/api/inventory", inventoryRoutes);

app.use(errorMiddleware);

export default app;
