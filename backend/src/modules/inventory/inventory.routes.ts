import { Router } from "express";
import { InventoryRepository } from "./inventory.repository";
import { InventoryService } from "./inventory.service";
import { InventoryController } from "./inventory.controller";

const router = Router();

const inventoryRepository = new InventoryRepository();

const inventoryService = new InventoryService(inventoryRepository);

const inventoryController = new InventoryController(inventoryService);

router.get("/", inventoryController.getAll.bind(inventoryController));

export default router;
