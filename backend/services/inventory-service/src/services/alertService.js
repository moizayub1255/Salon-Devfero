import InventoryItem from '../models/InventoryItem.js';
import sendLowStockNotification from '../utils/sendLowStockNotification.js';

class AlertService {
  // Check for low stock items and send notifications
  async checkLowStockItems() {
    try {
      const lowStockItems = await InventoryItem.find({
        $expr: { $lt: ['$quantity', '$reorderLevel'] }
      });

      lowStockItems.forEach(item => {
        console.log(`🚨 Low stock alert: ${item.name} (Remaining: ${item.quantity})`);
        sendLowStockNotification(item);
      });

      return lowStockItems;
    } catch (error) {
      console.error('Error checking low stock items:', error);
      throw error;
    }
  }

  // Mock booking service integration - deduct used products
  async deductStockForBooking(bookingDetails) {
    console.log(`📋 Booking Service → Processing inventory deduction for appointment #${bookingDetails.appointmentId}`);
    
    // Mock deduction logic
    for (const itemUsage of bookingDetails.usedItems) {
      console.log(`   Deducting ${itemUsage.quantity} units of ${itemUsage.itemName}`);
      
      // In future, this will update actual inventory
      // await InventoryItem.findOneAndUpdate(
      //   { itemId: itemUsage.itemId },
      //   { $inc: { quantity: -itemUsage.quantity } }
      // );
    }
    
    console.log('✅ Booking Service → Inventory deduction completed');
  }
}

export default new AlertService();