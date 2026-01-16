import SalonInventoryItem from "../models/SalonInventoryItem.js";
import SalonInventoryUsageLog from "../models/SalonInventoryUsageLog.js";

class SalonInventoryService {
  // Initialize default items on first setup
  async initializeDefaultItems() {
    const existingCount = await SalonInventoryItem.countDocuments();

    if (existingCount === 0) {
      const defaultItems = [
        {
          name: "Professional Shampoo",
          category: "Hair Care",
          brand: "Generic",
          quantity: 5000,
          unit: "ml",
          minimumStock: 1000,
          consumptionType: "PARTIAL",
          description: "Daily use professional shampoo for all hair types",
        },
        {
          name: "Hair Conditioner",
          category: "Hair Care",
          brand: "Generic",
          quantity: 5000,
          unit: "ml",
          minimumStock: 1000,
          consumptionType: "PARTIAL",
          description: "Professional hair conditioner",
        },
        {
          name: "Hair Color (Black)",
          category: "Chemicals",
          brand: "Generic",
          quantity: 500,
          unit: "grams",
          minimumStock: 100,
          consumptionType: "PARTIAL",
          description: "Professional black hair dye",
        },
        {
          name: "Hair Color (Brown)",
          category: "Chemicals",
          brand: "Generic",
          quantity: 500,
          unit: "grams",
          minimumStock: 100,
          consumptionType: "PARTIAL",
          description: "Professional brown hair dye",
        },
        {
          name: "Hair Color (Blonde)",
          category: "Chemicals",
          brand: "Generic",
          quantity: 500,
          unit: "grams",
          minimumStock: 100,
          consumptionType: "PARTIAL",
          description: "Professional blonde hair dye",
        },
        {
          name: "Facial Cream",
          category: "Skincare",
          brand: "Generic",
          quantity: 2000,
          unit: "grams",
          minimumStock: 500,
          consumptionType: "PARTIAL",
          description: "Premium facial cream for facials",
        },
        {
          name: "Hair Wax",
          category: "Hair Care",
          brand: "Generic",
          quantity: 2000,
          unit: "grams",
          minimumStock: 300,
          consumptionType: "PARTIAL",
          description: "Professional hair styling wax",
        },
        {
          name: "Disposable Gloves",
          category: "Hygiene",
          brand: "Generic",
          quantity: 500,
          unit: "pcs",
          minimumStock: 100,
          consumptionType: "UNIT",
          description: "Disposable latex gloves for salon use",
        },
        {
          name: "Facial Mask Kit",
          category: "Skincare",
          brand: "Generic",
          quantity: 50,
          unit: "pcs",
          minimumStock: 10,
          consumptionType: "UNIT",
          description: "Complete facial mask kit",
        },
        {
          name: "Hair Towels",
          category: "Accessories",
          brand: "Generic",
          quantity: 30,
          unit: "pcs",
          minimumStock: 10,
          consumptionType: "UNIT",
          description: "Professional hair drying towels",
        },
        {
          name: "Cotton Pads",
          category: "Hygiene",
          brand: "Generic",
          quantity: 1000,
          unit: "pcs",
          minimumStock: 200,
          consumptionType: "UNIT",
          description: "Reusable cotton pads",
        },
        {
          name: "Setting Powder",
          category: "Skincare",
          brand: "Generic",
          quantity: 500,
          unit: "grams",
          minimumStock: 100,
          consumptionType: "PARTIAL",
          description: "Setting powder for makeup",
        },
      ];

      await SalonInventoryItem.insertMany(defaultItems);
      console.log("Default salon inventory items created");
      return true;
    }
    return false;
  }

  // Get all salon inventory items
  async getAllItems(filters = {}) {
    const query = { isActive: true };

    if (filters.status) query.status = filters.status;
    if (filters.category) query.category = filters.category;
    if (filters.consumptionType)
      query.consumptionType = filters.consumptionType;

    return await SalonInventoryItem.find(query).sort({ createdAt: -1 });
  }

  // Get item by ID
  async getItemById(itemId) {
    return await SalonInventoryItem.findById(itemId);
  }

  // Create new item
  async createItem(itemData) {
    const item = new SalonInventoryItem(itemData);
    return await item.save();
  }

  // Update item
  async updateItem(itemId, updateData) {
    const item = await SalonInventoryItem.findByIdAndUpdate(
      itemId,
      updateData,
      { new: true, runValidators: true }
    );
    return item;
  }

  // Delete item (soft delete)
  async deleteItem(itemId) {
    return await SalonInventoryItem.findByIdAndUpdate(
      itemId,
      { isActive: false },
      { new: true }
    );
  }

  // Get low stock items
  async getLowStockItems() {
    return await SalonInventoryItem.find({
      status: { $in: ["Low", "Out"] },
      isActive: true,
    }).sort({ status: 1, createdAt: -1 });
  }

  // Consume inventory (deduct quantity when service is completed)
  async consumeInventory(
    appointmentId,
    serviceId,
    inventoryItemId,
    quantityUsed,
    updatedBy,
    updatedByRole,
    notes = null
  ) {
    const item = await SalonInventoryItem.findById(inventoryItemId);

    if (!item) {
      throw new Error("Inventory item not found");
    }

    if (!item.isActive) {
      throw new Error("This inventory item is no longer active");
    }

    const quantityBefore = item.quantity;
    const newQuantity = quantityBefore - quantityUsed;

    if (newQuantity < 0) {
      throw new Error(
        `Insufficient stock. Available: ${quantityBefore}${item.unit}, Requested: ${quantityUsed}${item.unit}`
      );
    }

    // Update inventory quantity
    item.quantity = newQuantity;
    await item.save();

    // Log the usage
    const usageLog = new SalonInventoryUsageLog({
      appointmentId,
      serviceId,
      inventoryItemId,
      itemName: item.name,
      consumptionType: item.consumptionType,
      quantityDeducted: quantityUsed,
      unit: item.unit,
      quantityBefore,
      quantityAfter: newQuantity,
      updatedBy,
      updatedByRole,
      notes,
    });

    await usageLog.save();

    return {
      success: true,
      item: item,
      usageLog: usageLog,
      message: `${quantityUsed}${item.unit} of ${item.name} consumed`,
    };
  }

  // Reverse inventory (restore when service is cancelled)
  async reverseInventory(usageLogId, reversedBy) {
    const usageLog = await SalonInventoryUsageLog.findById(usageLogId);

    if (!usageLog) {
      throw new Error("Usage log not found");
    }

    if (usageLog.isReversed) {
      throw new Error("This inventory usage has already been reversed");
    }

    // Get the item
    const item = await SalonInventoryItem.findById(usageLog.inventoryItemId);

    if (!item) {
      throw new Error("Inventory item not found");
    }

    // Restore the quantity
    item.quantity = usageLog.quantityBefore;
    await item.save();

    // Mark log as reversed
    usageLog.isReversed = true;
    usageLog.reversedAt = new Date();
    usageLog.reversedBy = reversedBy;
    await usageLog.save();

    return {
      success: true,
      item: item,
      message: `${usageLog.quantityDeducted}${usageLog.unit} of ${usageLog.itemName} restored`,
    };
  }

  // Get usage logs with filters
  async getUsageLogs(filters = {}) {
    const query = {};

    if (filters.appointmentId) query.appointmentId = filters.appointmentId;
    if (filters.serviceId) query.serviceId = filters.serviceId;
    if (filters.inventoryItemId)
      query.inventoryItemId = filters.inventoryItemId;
    if (filters.isReversed !== undefined) query.isReversed = filters.isReversed;
    if (filters.updatedByRole) query.updatedByRole = filters.updatedByRole;

    return await SalonInventoryUsageLog.find(query)
      .populate("inventoryItemId", "name category unit")
      .sort({ createdAt: -1 });
  }

  // Get usage logs by appointment
  async getUsageLogsByAppointment(appointmentId) {
    return await SalonInventoryUsageLog.find({ appointmentId })
      .populate("inventoryItemId", "name category unit")
      .sort({ createdAt: -1 });
  }

  // Bulk update item quantities (for manual adjustments)
  async adjustItemQuantity(itemId, newQuantity, adjustedBy, notes = null) {
    const item = await SalonInventoryItem.findById(itemId);

    if (!item) {
      throw new Error("Inventory item not found");
    }

    const quantityBefore = item.quantity;
    const quantityAdjusted = newQuantity - quantityBefore;

    item.quantity = newQuantity;
    item.lastModifiedBy = adjustedBy;
    await item.save();

    // Log this adjustment
    const usageLog = new SalonInventoryUsageLog({
      appointmentId: "MANUAL_ADJUSTMENT",
      serviceId: "ADJUSTMENT",
      inventoryItemId: itemId,
      itemName: item.name,
      consumptionType: item.consumptionType,
      quantityDeducted: Math.abs(quantityAdjusted),
      unit: item.unit,
      quantityBefore,
      quantityAfter: newQuantity,
      updatedBy: adjustedBy,
      updatedByRole: "ADMIN",
      notes: notes || "Manual quantity adjustment",
    });

    await usageLog.save();

    return {
      success: true,
      item: item,
      adjustment: quantityAdjusted,
      message: `Quantity adjusted from ${quantityBefore} to ${newQuantity}`,
    };
  }

  // Get inventory summary/dashboard
  async getInventorySummary() {
    const totalItems = await SalonInventoryItem.countDocuments({
      isActive: true,
    });
    const inStockItems = await SalonInventoryItem.countDocuments({
      status: "In Stock",
      isActive: true,
    });
    const lowStockItems = await SalonInventoryItem.countDocuments({
      status: "Low",
      isActive: true,
    });
    const outOfStockItems = await SalonInventoryItem.countDocuments({
      status: "Out",
      isActive: true,
    });

    const itemsByCategory = await SalonInventoryItem.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const itemsByConsumption = await SalonInventoryItem.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$consumptionType", count: { $sum: 1 } } },
    ]);

    const recentUsageLogs = await SalonInventoryUsageLog.find({
      isReversed: false,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("inventoryItemId", "name");

    return {
      totalItems,
      inStockItems,
      lowStockItems,
      outOfStockItems,
      itemsByCategory,
      itemsByConsumption,
      recentUsageLogs,
    };
  }
}

export default new SalonInventoryService();
