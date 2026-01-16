import express from "express";
import salonInventoryController from "../controllers/salonInventoryController.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Initialize default items
router.post(
  "/initialize",
  salonInventoryController.initializeDefaultItems.bind(salonInventoryController)
);

// Dashboard/Summary
router.get(
  "/summary",
  salonInventoryController.getInventorySummary.bind(salonInventoryController)
);

// Get low stock items
router.get(
  "/low-stock",
  salonInventoryController.getLowStockItems.bind(salonInventoryController)
);

// Get all items
router.get(
  "/items",
  salonInventoryController.getAllItems.bind(salonInventoryController)
);

// Get single item
router.get(
  "/items/:id",
  salonInventoryController.getItemById.bind(salonInventoryController)
);

// Create new item
router.post(
  "/items",
  upload.single("image"),
  salonInventoryController.createItem.bind(salonInventoryController)
);

// Update item
router.patch(
  "/items/:id",
  upload.single("image"),
  salonInventoryController.updateItem.bind(salonInventoryController)
);

// Delete item (soft delete)
router.delete(
  "/items/:id",
  salonInventoryController.deleteItem.bind(salonInventoryController)
);

// Consume inventory (when service is completed)
router.post(
  "/consume",
  salonInventoryController.consumeInventory.bind(salonInventoryController)
);

// Adjust quantity manually
router.patch(
  "/items/:id/adjust",
  salonInventoryController.adjustItemQuantity.bind(salonInventoryController)
);

// Reverse inventory (when service is cancelled)
router.post(
  "/reverse",
  salonInventoryController.reverseInventory.bind(salonInventoryController)
);

// Usage logs
router.get(
  "/logs/usage",
  salonInventoryController.getUsageLogs.bind(salonInventoryController)
);

router.get(
  "/logs/appointment/:appointmentId",
  salonInventoryController.getUsageLogsByAppointment.bind(
    salonInventoryController
  )
);

export default router;
