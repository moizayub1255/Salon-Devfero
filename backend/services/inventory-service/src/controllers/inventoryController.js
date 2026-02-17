import inventoryService from "../services/inventoryService.js";
import alertService from "../services/alertService.js";
import { uploadImage, deleteImage } from "../utils/uploadImage.js";

class InventoryController {
  // Create new inventory item
  async createItem(req, res) {
    try {
      let imageData = {};

      // Handle image upload if provided
      if (req.file) {
        const { buffer } = req.file;
        imageData = await uploadImage(buffer, req.body.name);
      }

      const newItem = await inventoryService.createItem(req.body, imageData);

      res.status(201).json({
        success: true,
        message: "Item created successfully",
        data: newItem,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get all inventory items
  async getAllItems(req, res) {
    try {
      const filters = {
        category: req.query.category,
        brand: req.query.brand,
        lowStockOnly: req.query.lowStockOnly,
        search: req.query.search,
      };

      const items = await inventoryService.getAllItems(filters);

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

  // Get single item by ID
  async getItem(req, res) {
    try {
      const item = await inventoryService.getItemById(req.params.id);

      res.status(200).json({
        success: true,
        data: item,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Update item
  async updateItem(req, res) {
    try {
      let imageData = {};

      // Handle image upload if provided
      if (req.file) {
        const { buffer } = req.file;

        // Get current item to delete old image
        const currentItem = await inventoryService.getItemById(req.params.id);
        if (currentItem.publicId) {
          await deleteImage(currentItem.publicId);
        }

        imageData = await uploadImage(
          buffer,
          req.body.name || currentItem.name,
        );
      }

      const updateData = { ...req.body, ...imageData };
      const updatedItem = await inventoryService.updateItem(
        req.params.id,
        updateData,
      );

      res.status(200).json({
        success: true,
        message: "Item updated successfully",
        data: updatedItem,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Delete item
  async deleteItem(req, res) {
    try {
      const item = await inventoryService.deleteItem(req.params.id);

      // Delete image from Cloudinary if exists
      if (item.publicId) {
        await deleteImage(item.publicId);
      }

      res.status(200).json({
        success: true,
        message: "Item deleted successfully",
        data: item,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Restock item
  async restockItem(req, res) {
    try {
      const updatedItem = await inventoryService.restockItem(
        req.params.id,
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "Item restocked successfully",
        data: updatedItem,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get low stock items
  async getLowStockItems(req, res) {
    try {
      const lowStockItems = await inventoryService.getLowStockItems();

      res.status(200).json({
        success: true,
        count: lowStockItems.length,
        data: lowStockItems,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Check low stock alerts
  async checkAlerts(req, res) {
    try {
      const lowStockItems = await alertService.checkLowStockItems();

      res.status(200).json({
        success: true,
        message: `Found ${lowStockItems.length} low stock items`,
        data: lowStockItems,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Mock booking integration - deduct stock
  async deductStock(req, res) {
    try {
      const { appointmentId, usedItems } = req.body;

      await alertService.deductStockForBooking({ appointmentId, usedItems });

      res.status(200).json({
        success: true,
        message: "Stock deduction processed successfully",
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get inventory analytics
  async getAnalytics(req, res) {
    try {
      const analytics = await inventoryService.getInventoryAnalytics();

      res.status(200).json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get retail products for shop/customers
  async getRetailProducts(req, res) {
    try {
      // Get all items that can be sold to customers
      const items = await inventoryService.getAllItems({});

      // Format items as retail products with markup
      const retailProducts = items.map((item) => ({
        id: item._id,
        itemId: item.itemId,
        title: item.name,
        category: item.category,
        brand: item.brand,
        retailPrice: (parseFloat(item.pricePerUnit) * 1.5).toFixed(2), // 50% markup
        costPrice: item.pricePerUnit,
        image: item.imageUrl || "/grid1.webp",
        description: `Premium ${item.name} - ${item.category}`,
        available: item.quantity > 0,
      }));

      res.status(200).json({
        success: true,
        count: retailProducts.length,
        data: retailProducts,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new InventoryController();
