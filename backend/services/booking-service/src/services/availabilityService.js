import Booking from "../models/Booking.js";
import ServiceModel from "../models/Service.js";
import StaffModel from "../models/Staff.js";

class AvailabilityService {
  // Mock service catalog data
  static serviceCatalog = {
    SERVICE_HAIRCUT: { duration: 60, price: 30 },
    SERVICE_COLOR: { duration: 120, price: 80 },
    SERVICE_STYLING: { duration: 45, price: 25 },
    SERVICE_MANICURE: { duration: 60, price: 35 },
    SERVICE_PEDICURE: { duration: 75, price: 40 },
  };

  // Mock staff data
  static staffMembers = {
    STAFF001: {
      name: "Alice Johnson",
      services: ["SERVICE_HAIRCUT", "SERVICE_STYLING"],
    },
    STAFF002: {
      name: "Bob Smith",
      services: ["SERVICE_COLOR", "SERVICE_HAIRCUT"],
    },
    STAFF003: {
      name: "Carol Davis",
      services: ["SERVICE_MANICURE", "SERVICE_PEDICURE"],
    },
  };

  // Generate time slots (9 AM to 6 PM, 1-hour slots)
  static generateTimeSlots() {
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      const startTime = `${hour.toString().padStart(2, "0")}:00`;
      const endTime = `${(hour + 1).toString().padStart(2, "0")}:00`;
      slots.push(`${startTime}-${endTime}`);
    }
    return slots;
  }

  // Check if a staff member is available for a given date and time slot
  static async checkAvailability(staffId, date, timeSlot) {
    try {
      // Check for existing bookings
      const existingBooking = await Booking.findOne({
        staffId,
        date: {
          $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          $lt: new Date(new Date(date).setHours(23, 59, 59, 999)),
        },
        timeSlot,
        status: { $in: ["Pending", "Confirmed", "Checked-In", "In-Service"] },
      });

      return !existingBooking;
    } catch (error) {
      console.error("Error checking availability:", error);
      return false;
    }
  }

  // Get available time slots for a staff member on a specific date
  static async getAvailableSlots(staffId, date) {
    try {
      const allSlots = this.generateTimeSlots();
      const availableSlots = [];

      // Get existing bookings for the staff on the given date
      const existingBookings = await Booking.find({
        staffId,
        date: {
          $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          $lt: new Date(new Date(date).setHours(23, 59, 59, 999)),
        },
        status: { $in: ["Pending", "Confirmed", "Checked-In", "In-Service"] },
      });

      const bookedSlots = existingBookings.map((booking) => booking.timeSlot);

      // Check each slot for availability with buffer time
      for (const slot of allSlots) {
        if (!bookedSlots.includes(slot)) {
          // Check buffer time (15 minutes before and after)
          const [startTime] = slot.split("-");
          const slotStartMinutes = this.timeToMinutes(startTime);

          // Check if there's a booking ending within 15 minutes before this slot
          const hasConflictBefore = existingBookings.some((booking) => {
            const [_, bookingEndTime] = booking.timeSlot.split("-");
            const bookingEndMinutes = this.timeToMinutes(bookingEndTime);
            return slotStartMinutes - bookingEndMinutes < 15;
          });

          // Check if there's a booking starting within 15 minutes after this slot
          const hasConflictAfter = existingBookings.some((booking) => {
            const [bookingStartTime] = booking.timeSlot.split("-");
            const bookingStartMinutes = this.timeToMinutes(bookingStartTime);
            return bookingStartMinutes - slotStartMinutes - 60 < 15;
          });

          if (!hasConflictBefore && !hasConflictAfter) {
            availableSlots.push(slot);
          }
        }
      }

      return availableSlots;
    } catch (error) {
      console.error("Error getting available slots:", error);
      return [];
    }
  }

  // Helper: Convert time string to minutes
  static timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  }

  // Validate service and staff compatibility
  static validateServiceStaff(serviceId, staffId) {
    // Prefer DB-backed staff/services if available
    return (async () => {
      try {
        const [staff, service] = await Promise.all([
          StaffModel.findOne({ staffId }),
          ServiceModel.findOne({ key: serviceId }),
        ]);

        if (staff && service) {
          if (!staff.services.includes(serviceId)) {
            return {
              valid: false,
              message: "Staff member does not provide this service",
            };
          }
          return {
            valid: true,
            service: {
              duration: service.duration,
              price: service.price,
              name: service.name,
            },
            staff,
          };
        }

        // Fallback to static catalog
        const fallbackStaff = this.staffMembers[staffId];
        const fallbackService = this.serviceCatalog[serviceId];

        if (!fallbackStaff)
          return { valid: false, message: "Invalid staff ID" };
        if (!fallbackService)
          return { valid: false, message: "Invalid service ID" };
        if (!fallbackStaff.services.includes(serviceId)) {
          return {
            valid: false,
            message: "Staff member does not provide this service",
          };
        }

        return { valid: true, service: fallbackService, staff: fallbackStaff };
      } catch (err) {
        console.error("validateServiceStaff error", err);
        return { valid: false, message: "Error validating service/staff" };
      }
    })();
  }

  // Get service price
  static async getServicePrice(serviceId) {
    try {
      const service = await ServiceModel.findOne({ key: serviceId }).lean();
      if (service) return service.price || 0;
      return this.serviceCatalog[serviceId]?.price || 0;
    } catch (err) {
      console.error("getServicePrice error", err);
      return this.serviceCatalog[serviceId]?.price || 0;
    }
  }
}

export default AvailabilityService;
