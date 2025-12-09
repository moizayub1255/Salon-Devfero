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

  // Generate time slots between working hours by step minutes (default 60)
  static generateTimeSlots(stepMinutes = 60, openHour = 9, closeHour = 18) {
    const slots = [];
    const dayStart = openHour * 60;
    const dayEnd = closeHour * 60;
    for (let m = dayStart; m + stepMinutes <= dayEnd; m += stepMinutes) {
      const startTime = this.minutesToTime(m);
      const endTime = this.minutesToTime(m + stepMinutes);
      slots.push(`${startTime}-${endTime}`);
    }
    return slots;
  }

  // Check if a staff member is available for a given date and time slot
  static async checkAvailability(
    staffId,
    date,
    timeSlot,
    excludeBookingId = null
  ) {
    try {
      // Only block if exact same timeSlot exists on that date for that staff
      const query = {
        staffId,
        date: {
          $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          $lt: new Date(new Date(date).setHours(23, 59, 59, 999)),
        },
        timeSlot,
        status: { $in: ["Pending", "Confirmed", "Checked-In", "In-Service"] },
      };
      if (excludeBookingId) {
        try {
          query._id = { $ne: excludeBookingId };
        } catch (e) {
          // ignore if invalid id
        }
      }

      const existingBooking = await Booking.findOne(query);
      return !existingBooking;
    } catch (error) {
      console.error("Error checking availability:", error);
      return false;
    }
  }

  // Get available time slots for a staff member on a specific date
  static async getAvailableSlots(
    staffId,
    date,
    durationMinutes = 60,
    bufferMinutes = 15
  ) {
    try {
      const step = Math.max(5, parseInt(durationMinutes) || 60); // minimal step 5 to avoid zero
      const allSlots = this.generateTimeSlots(step);

      // Get existing bookings for the staff on the given date
      const existingBookings = await Booking.find({
        staffId,
        date: {
          $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          $lt: new Date(new Date(date).setHours(23, 59, 59, 999)),
        },
        status: { $in: ["Pending", "Confirmed", "Checked-In", "In-Service"] },
      });

      // Build blocked intervals in minutes, extending by buffer after each booking
      const blocked = existingBookings.map((b) => {
        const [start, end] = (b.timeSlot || "").split("-");
        return {
          start: this.timeToMinutes(start),
          end: this.timeToMinutes(end) + bufferMinutes,
        };
      });

      // Filter out overlapping slots: overlap if slotStart < blockEnd && blockStart < slotEnd
      const availableSlots = allSlots.filter((slot) => {
        const [s, e] = slot.split("-");
        const sMin = this.timeToMinutes(s);
        const eMin = this.timeToMinutes(e);
        return !blocked.some((blk) => sMin < blk.end && blk.start < eMin);
      });

      return availableSlots;
    } catch (error) {
      console.error("Error getting available slots:", error);
      return [];
    }
  }

  // Helper: Convert time string to minutes
  static timeToMinutes(timeStr) {
    const [hours, minutes] = (timeStr || "00:00").split(":").map(Number);
    return hours * 60 + minutes;
  }

  // Helper: Convert minutes to HH:MM
  static minutesToTime(totalMinutes) {
    const h = Math.floor(totalMinutes / 60)
      .toString()
      .padStart(2, "0");
    const m = (totalMinutes % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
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
