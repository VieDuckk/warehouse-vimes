import { Router } from "express";

import { ProductRepository } from "./product.repository";
import { ProductService } from "./product.service";
import { ProductController } from "./product.controller";
import { validateCreateProduct, validateId } from "../../middlewares/validate";

const router = Router();

const productRepository = new ProductRepository();

const productService = new ProductService(productRepository);

const productController = new ProductController(productService);

router.get("/", productController.getAll);

router.get("/:id", validateId, productController.getById);

router.post("/", validateCreateProduct, productController.create);
export default router;
