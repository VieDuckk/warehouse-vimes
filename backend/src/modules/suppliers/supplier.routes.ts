import { Router } from "express";
import { SupplierRepository } from "./supplier.repository";
import { SupplierService } from "./supplier.service";
import { SupplierController } from "./supplier.controller";

const router = Router();

const repository = new SupplierRepository();
const service = new SupplierService(repository);
const controller = new SupplierController(service);

router.get("/", controller.findAll);
router.get("/:id", controller.findById);
router.post("/", controller.create);

export default router;
