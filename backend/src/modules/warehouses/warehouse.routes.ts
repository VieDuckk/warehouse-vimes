import { Router } from "express";
import { WarehouseRepository } from "./warehouse.repository";
import { WarehouseService } from "./warehouse.service";
import { WarehouseController } from "./warehouse.controller";

const router = Router();

const repository = new WarehouseRepository();
const service = new WarehouseService(repository);
const controller = new WarehouseController(service);

router.get("/", controller.findAll);
router.get("/:id", controller.findById);
router.post("/", controller.create);

export default router;
