import express from "express";
import inventoryController from "../controllers/inventoryController.js";
import {
  upload,
  validateItem,
  validateRestock,
} from "../middleware/validateItem.js";

const router = express.Router();

// Get retail products for customers/shop
router.get("/retail/products", inventoryController.getRetailProducts);

// Create new inventory item
router.post(
  "/",
  upload.single("image"),
  validateItem,
  inventoryController.createItem,
);

// Get all inventory items
router.get("/", inventoryController.getAllItems);

// Get inventory analytics
router.get("/analytics", inventoryController.getAnalytics);

// Get low stock items
router.get("/low-stock", inventoryController.getLowStockItems);

// Check alerts
router.get("/alerts/check", inventoryController.checkAlerts);

// Get single item by ID
router.get("/:id", inventoryController.getItem);

// Update item
router.put(
  "/:id",
  upload.single("image"),
  validateItem,
  inventoryController.updateItem,
);

// Delete item
router.delete("/:id", inventoryController.deleteItem);

// Restock item
router.patch("/restock/:id", validateRestock, inventoryController.restockItem);

// Mock booking integration - deduct stock
router.post("/booking/deduct", inventoryController.deductStock);

export default router;
