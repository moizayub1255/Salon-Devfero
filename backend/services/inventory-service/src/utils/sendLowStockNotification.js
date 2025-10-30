const sendLowStockNotification = (item) => {
  // Mock integration with Notification Service
  console.log(`📧 Notification Service → Alert: ${item.name} is below reorder level!`);
  console.log(`   Item: ${item.name}`);
  console.log(`   Current Stock: ${item.quantity}`);
  console.log(`   Reorder Level: ${item.reorderLevel}`);
  console.log(`   Brand: ${item.brand}`);
  console.log(`   Category: ${item.category}`);
  console.log(`   Notification sent to admin at ${new Date().toISOString()}`);
  
  // In future, this will make actual HTTP request to Notification Service
  // fetch(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/low-stock`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({
  //     itemId: item.itemId,
  //     itemName: item.name,
  //     currentStock: item.quantity,
  //     reorderLevel: item.reorderLevel,
  //     brand: item.brand,
  //     category: item.category
  //   })
  // });
};

export default sendLowStockNotification;