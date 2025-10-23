// Mock notification service
class NotificationService {
  static async sendBookingConfirmation(booking) {
    console.log(`📧 Sending booking confirmation to user ${booking.userId}`);
    console.log(`   Booking ID: ${booking._id}`);
    console.log(`   Date: ${booking.date}, Time: ${booking.timeSlot}`);
    console.log(`   Service: ${booking.serviceId}`);
    
    // Mock API call to notification service
    try {
      // In future: await fetch(`${process.env.NOTIFICATION_SERVICE_URL}/notifications`, {...})
      console.log('✅ Mock: Notification sent successfully');
      return { success: true, message: 'Notification sent' };
    } catch (error) {
      console.error('❌ Mock: Notification failed:', error.message);
      return { success: false, message: 'Notification failed' };
    }
  }

  static async sendBookingUpdate(booking, changes) {
    console.log(`📧 Sending booking update to user ${booking.userId}`);
    console.log(`   Booking ID: ${booking._id}`);
    console.log(`   Changes:`, changes);
    
    // Mock API call
    console.log('✅ Mock: Update notification sent');
    return { success: true, message: 'Update notification sent' };
  }

  static async sendCancellationNotification(booking, reason = '') {
    console.log(`📧 Sending cancellation notification to user ${booking.userId}`);
    console.log(`   Booking ID: ${booking._id}`);
    console.log(`   Reason: ${reason || 'No reason provided'}`);
    
    // Mock API call
    console.log('✅ Mock: Cancellation notification sent');
    return { success: true, message: 'Cancellation notification sent' };
  }

  static async sendReminder(booking) {
    console.log(`📧 Sending reminder for booking to user ${booking.userId}`);
    console.log(`   Booking ID: ${booking._id}`);
    console.log(`   Date: ${booking.date}, Time: ${booking.timeSlot}`);
    
    // Mock API call
    console.log('✅ Mock: Reminder sent');
    return { success: true, message: 'Reminder sent' };
  }
}

export default NotificationService;