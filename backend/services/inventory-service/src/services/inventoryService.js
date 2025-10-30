import InventoryItem from '../models/InventoryItem.js';
import alertService from './alertService.js';

class InventoryService {
  // Generate unique item ID
  generateItemId() {
    return `ITEM${Date.now()}${Math.random().toString(36).substr(2, 9)}`.toUpperCase();
  }

  // Create new inventory item
  async createItem(itemData, imageData) {
    try {
      const itemId = this.generateItemId();
      const newItem = new InventoryItem({
        ...itemData,
        itemId,
        ...imageData
      });

      const savedItem = await newItem.save();
      
      // Check for low stock after creation
      savedItem.checkLowStock();

      return savedItem;
    } catch (error) {
      throw error;
    }
  }

  // Get all items with optional filtering
  async getAllItems(filters = {}) {
    try {
      const { category, brand, lowStockOnly, search } = filters;
      let query = {};

      if (category) query.category = new RegExp(category, 'i');
      if (brand) query.brand = new RegExp(brand, 'i');
      if (search) {
        query.$or = [
          { name: new RegExp(search, 'i') },
          { itemId: new RegExp(search, 'i') }
        ];
      }
      if (lowStockOnly === 'true') {
        query.$expr = { $lt: ['$quantity', '$reorderLevel'] };
      }

      const items = await InventoryItem.find(query).sort({ createdAt: -1 });
      return items;
    } catch (error) {
      throw error;
    }
  }

  // Get item by ID
  async getItemById(id) {
    try {
      const item = await InventoryItem.findById(id);
      if (!item) {
        throw new Error('Item not found');
      }
      return item;
    } catch (error) {
      throw error;
    }
  }

  // Get item by itemId
  async getItemByItemId(itemId) {
    try {
      const item = await InventoryItem.findOne({ itemId });
      if (!item) {
        throw new Error('Item not found');
      }
      return item;
    } catch (error) {
      throw error;
    }
  }

  // Update item
  async updateItem(id, updateData) {
    try {
      const item = await InventoryItem.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: Date.now() },
        { new: true, runValidators: true }
      );

      if (!item) {
        throw new Error('Item not found');
      }

      // Check for low stock after update
      item.checkLowStock();

      return item;
    } catch (error) {
      throw error;
    }
  }

  // Delete item
  async deleteItem(id) {
    try {
      const item = await InventoryItem.findById(id);
      if (!item) {
        throw new Error('Item not found');
      }
      await InventoryItem.findByIdAndDelete(id);
      return item;
    } catch (error) {
      throw error;
    }
  }

  // Restock item
  async restockItem(id, restockData) {
    try {
      const { addedQuantity, supplier } = restockData;
      
      const item = await InventoryItem.findById(id);
      if (!item) {
        throw new Error('Item not found');
      }

      const updatedItem = await InventoryItem.findByIdAndUpdate(
        id,
        {
          $inc: { quantity: addedQuantity },
          supplier: supplier || item.supplier,
          lastRestocked: Date.now(),
          updatedAt: Date.now()
        },
        { new: true, runValidators: true }
      );

      console.log(`📦 Restocked ${addedQuantity} ${item.unit} of ${item.name}`);

      return updatedItem;
    } catch (error) {
      throw error;
    }
  }

  // Get low stock items
  async getLowStockItems() {
    try {
      const lowStockItems = await InventoryItem.find({
        $expr: { $lt: ['$quantity', '$reorderLevel'] }
      }).sort({ quantity: 1 });

      return lowStockItems;
    } catch (error) {
      throw error;
    }
  }

  // Mock analytics data
  async getInventoryAnalytics() {
    try {
      const totalItems = await InventoryItem.countDocuments();
      const lowStockCount = await InventoryItem.countDocuments({
        $expr: { $lt: ['$quantity', '$reorderLevel'] }
      });
      const totalValue = await InventoryItem.aggregate([
        {
          $group: {
            _id: null,
            totalValue: { $sum: { $multiply: ['$quantity', '$pricePerUnit'] } }
          }
        }
      ]);

      return {
        totalItems,
        lowStockCount,
        totalValue: totalValue[0]?.totalValue || 0,
        categories: await this.getCategoryStats()
      };
    } catch (error) {
      throw error;
    }
  }

  // Get category statistics
  async getCategoryStats() {
    try {
      return await InventoryItem.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalValue: { $sum: { $multiply: ['$quantity', '$pricePerUnit'] } }
          }
        }
      ]);
    } catch (error) {
      throw error;
    }
  }
}

export default new InventoryService();