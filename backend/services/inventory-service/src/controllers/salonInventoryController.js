import salonInventoryService from "../services/salonInventoryService.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

class SalonInventoryController {
  // Initialize default items
  async initializeDefaultItems(req, res) {
    try {
      const result = await salonInventoryService.initializeDefaultItems();
      res.status(201).json({
        success: true,
        message: result
          ? "Default salon inventory items initialized"
          : "Default items already exist",
        initialized: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get all salon inventory items
  async getAllItems(req, res) {
    try {
      const { status, category, consumptionType } = req.query;
      const filters = {};

      if (status) filters.status = status;
      if (category) filters.category = category;
      if (consumptionType) filters.consumptionType = consumptionType;

      const items = await salonInventoryService.getAllItems(filters);

      res.status(200).json({
        success: true,
        count: items.length,
        data: items,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get single item
  async getItemById(req, res) {
    try {
      const { id } = req.params;
      const item = await salonInventoryService.getItemById(id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Salon inventory item not found",
        });
      }

      res.status(200).json({
        success: true,
        data: item,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Create new salon inventory item
  async createItem(req, res) {
    try {
      const {
        name,
        category,
        brand,
        quantity,
        unit,
        minimumStock,
        consumptionType,
        description,
      } = req.body;

      // Validation
      if (
        !name ||
        !category ||
        !unit ||
        !minimumStock === undefined ||
        !consumptionType
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Please provide all required fields: name, category, unit, minimumStock, consumptionType",
        });
      }

      if (!["PARTIAL", "UNIT"].includes(consumptionType)) {
        return res.status(400).json({
          success: false,
          message: "Consumption type must be either PARTIAL or UNIT",
        });
      }

      const itemData = {
        name,
        category,
        brand: brand || null,
        quantity: quantity || 0,
        unit,
        minimumStock,
        consumptionType,
        description: description || null,
        createdBy: req.body.createdBy || "ADMIN",
        lastModifiedBy: req.body.createdBy || "ADMIN",
      };

      // Handle optional image upload
      if (req.file) {
        try {
          const uploadResult = await uploadToCloudinary(
            req.file.buffer,
            req.file.originalname
          );
          itemData.imageUrl = uploadResult.secure_url;
        } catch (imageError) {
          console.error("Image upload error:", imageError);
          return res.status(400).json({
            success: false,
            message: `Image upload failed: ${imageError.message}`,
          });
        }
      }

      const item = await salonInventoryService.createItem(itemData);

      res.status(201).json({
        success: true,
        message: "Salon inventory item created successfully",
        data: item,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Update salon inventory item
  async updateItem(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        category,
        brand,
        quantity,
        unit,
        minimumStock,
        consumptionType,
        description,
        lastModifiedBy,
      } = req.body;

      const updateData = {};

      if (name) updateData.name = name;
      if (category) updateData.category = category;
      if (brand) updateData.brand = brand;
      if (quantity !== undefined) updateData.quantity = quantity;
      if (unit) updateData.unit = unit;
      if (minimumStock !== undefined) updateData.minimumStock = minimumStock;
      if (consumptionType) updateData.consumptionType = consumptionType;
      if (description) updateData.description = description;
      if (lastModifiedBy) updateData.lastModifiedBy = lastModifiedBy;

      // Handle optional image upload
      if (req.file) {
        try {
          const uploadResult = await uploadToCloudinary(
            req.file.buffer,
            req.file.originalname
          );
          updateData.imageUrl = uploadResult.secure_url;
        } catch (imageError) {
          console.error("Image upload error:", imageError);
          return res.status(400).json({
            success: false,
            message: `Image upload failed: ${imageError.message}`,
          });
        }
      }

      const item = await salonInventoryService.updateItem(id, updateData);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Salon inventory item not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Salon inventory item updated successfully",
        data: item,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Delete salon inventory item (soft delete)
  async deleteItem(req, res) {
    try {
      const { id } = req.params;
      const item = await salonInventoryService.deleteItem(id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Salon inventory item not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Salon inventory item deleted successfully",
        data: item,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get low stock items
  async getLowStockItems(req, res) {
    try {
      const items = await salonInventoryService.getLowStockItems();

      res.status(200).json({
        success: true,
        count: items.length,
        message: `Found ${items.length} low/out of stock items`,
        data: items,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Consume inventory when service is completed
  async consumeInventory(req, res) {
    try {
      const {
        appointmentId,
        serviceId,
        inventoryItemId,
        quantityUsed,
        updatedBy,
        updatedByRole,
        notes,
      } = req.body;

      // Validation
      if (
        !appointmentId ||
        !serviceId ||
        !inventoryItemId ||
        !quantityUsed ||
        !updatedBy ||
        !updatedByRole
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Please provide: appointmentId, serviceId, inventoryItemId, quantityUsed, updatedBy, updatedByRole",
        });
      }

      if (quantityUsed <= 0) {
        return res.status(400).json({
          success: false,
          message: "Quantity used must be greater than 0",
        });
      }

      if (!["STAFF", "ADMIN"].includes(updatedByRole)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role. Must be STAFF or ADMIN",
        });
      }

      const result = await salonInventoryService.consumeInventory(
        appointmentId,
        serviceId,
        inventoryItemId,
        quantityUsed,
        updatedBy,
        updatedByRole,
        notes
      );

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          item: result.item,
          usageLog: result.usageLog,
        },
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Reverse inventory when service is cancelled/reverted
  async reverseInventory(req, res) {
    try {
      const { usageLogId, reversedBy } = req.body;

      if (!usageLogId || !reversedBy) {
        return res.status(400).json({
          success: false,
          message: "Please provide usageLogId and reversedBy",
        });
      }

      const result = await salonInventoryService.reverseInventory(
        usageLogId,
        reversedBy
      );

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          item: result.item,
        },
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get usage logs
  async getUsageLogs(req, res) {
    try {
      const {
        appointmentId,
        serviceId,
        inventoryItemId,
        isReversed,
        updatedByRole,
      } = req.query;

      const filters = {};
      if (appointmentId) filters.appointmentId = appointmentId;
      if (serviceId) filters.serviceId = serviceId;
      if (inventoryItemId) filters.inventoryItemId = inventoryItemId;
      if (isReversed !== undefined) filters.isReversed = isReversed === "true";
      if (updatedByRole) filters.updatedByRole = updatedByRole;

      const logs = await salonInventoryService.getUsageLogs(filters);

      res.status(200).json({
        success: true,
        count: logs.length,
        data: logs,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get usage logs by appointment
  async getUsageLogsByAppointment(req, res) {
    try {
      const { appointmentId } = req.params;

      const logs = await salonInventoryService.getUsageLogsByAppointment(
        appointmentId
      );

      res.status(200).json({
        success: true,
        count: logs.length,
        data: logs,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Adjust item quantity manually (admin only)
  async adjustItemQuantity(req, res) {
    try {
      const { id } = req.params;
      const { newQuantity, adjustedBy, notes } = req.body;

      if (newQuantity === undefined || !adjustedBy) {
        return res.status(400).json({
          success: false,
          message: "Please provide newQuantity and adjustedBy",
        });
      }

      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          message: "Quantity cannot be negative",
        });
      }

      const result = await salonInventoryService.adjustItemQuantity(
        id,
        newQuantity,
        adjustedBy,
        notes
      );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result.item,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get inventory dashboard summary
  async getInventorySummary(req, res) {
    try {
      const summary = await salonInventoryService.getInventorySummary();

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new SalonInventoryController();
