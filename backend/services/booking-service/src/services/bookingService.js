import Booking from "../models/Booking.js";
import AvailabilityService from "./availabilityService.js";
import NotificationService from "../utils/sendNotification.js";
import StaffModel from "../models/Staff.js";

class BookingService {
  // Create a new booking
  static async createBooking(bookingData) {
    try {
      const {
        userId,
        staffId = null,
        serviceId,
        date,
        timeSlot,
        notes,
        guest,
        name,
        email,
        phone,
      } = bookingData;

      // Resolve staff identifier: if caller passed a Mongo _id, prefer the business staffId
      let resolvedStaffId = staffId;
      try {
        if (staffId) {
          // attempt to find by _id first
          const staffDoc = await StaffModel.findOne({
            $or: [{ _id: staffId }, { staffId }],
          }).lean();
          if (staffDoc) {
            // prefer stored business-facing staffId if present
            resolvedStaffId = staffDoc.staffId || String(staffDoc._id);
          }
        }
      } catch (e) {
        // ignore resolution errors and continue with provided staffId
      }

      // Validate service and staff using resolved staffId
      const validation = await AvailabilityService.validateServiceStaff(
        serviceId,
        resolvedStaffId
      );
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      // Check availability
      const isAvailable = await AvailabilityService.checkAvailability(
        resolvedStaffId || null,
        date,
        timeSlot
      );
      if (!isAvailable) {
        throw new Error("Selected time slot is not available");
      }

      // Race-safe guard: ensure no existing booking with same staff/date/slot
      const conflict = await Booking.findOne({
        staffId: resolvedStaffId || null,
        date: new Date(date),
        timeSlot,
      });
      if (conflict) {
        throw new Error(
          "This staff already has a booking at the selected time"
        );
      }

      // Calculate price
      const price = await AvailabilityService.getServicePrice(serviceId);

      // Create booking
      const booking = new Booking({
        userId: userId || null,
        guest: !!guest,
        name: guest ? name : undefined,
        email: guest ? email : undefined,
        phone: guest ? phone : undefined,
        staffId: resolvedStaffId,
        serviceId,
        date: new Date(date),
        timeSlot,
        price,
        notes: notes || "",
        status: "Pending",
      });

      const savedBooking = await booking.save();

      // Send confirmation notification
      await NotificationService.sendBookingConfirmation(savedBooking);

      return {
        success: true,
        data: savedBooking,
        message: "Booking created successfully",
      };
    } catch (error) {
      console.error("Error creating booking:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  // Get all bookings with filters
  static async getBookings(filters = {}) {
    try {
      const {
        userId,
        staffId,
        serviceId,
        status,
        dateFrom,
        dateTo,
        page = 1,
        limit = 10,
      } = filters;

      const query = {};

      if (userId) query.userId = userId;
      if (staffId) {
        // Accept either business staffId or a Mongo _id (or either stored form)
        try {
          const candidates = [String(staffId)];
          const staffDoc = await StaffModel.findOne({
            $or: [{ staffId }, { _id: staffId }],
          }).lean();
          if (staffDoc) {
            if (staffDoc.staffId) candidates.push(String(staffDoc.staffId));
            candidates.push(String(staffDoc._id));
          }
          query.staffId = { $in: [...new Set(candidates)] };
        } catch (e) {
          query.staffId = staffId;
        }
      }
      if (serviceId) query.serviceId = serviceId;
      if (status) query.status = status;

      // Date range filter
      if (dateFrom || dateTo) {
        query.date = {};
        if (dateFrom) query.date.$gte = new Date(dateFrom);
        if (dateTo) query.date.$lte = new Date(dateTo);
      }

      const skip = (page - 1) * limit;

      const bookings = await Booking.find(query)
        .sort({ date: 1, timeSlot: 1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Booking.countDocuments(query);

      return {
        success: true,
        data: {
          bookings,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit),
          },
        },
      };
    } catch (error) {
      console.error("Error fetching bookings:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  // Get single booking by ID
  static async getBookingById(bookingId) {
    try {
      const booking = await Booking.findById(bookingId);

      if (!booking) {
        throw new Error("Booking not found");
      }

      return {
        success: true,
        data: booking,
      };
    } catch (error) {
      console.error("Error fetching booking:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  // Update booking
  static async updateBooking(bookingId, updateData) {
    try {
      const booking = await Booking.findById(bookingId);

      if (!booking) {
        throw new Error("Booking not found");
      }

      // Check if booking can be modified
      if (booking.status === "Completed" || booking.status === "Cancelled") {
        throw new Error("Cannot modify completed or cancelled booking");
      }

      const changes = {};

      // Handle rescheduling
      if (updateData.date || updateData.timeSlot) {
        const newDate = updateData.date
          ? new Date(updateData.date)
          : booking.date;
        const newTimeSlot = updateData.timeSlot || booking.timeSlot;

        // Check new availability
        const isAvailable = await AvailabilityService.checkAvailability(
          booking.staffId,
          newDate,
          newTimeSlot
        );

        if (!isAvailable) {
          throw new Error("New time slot is not available");
        }

        // Prevent conflicts with other bookings for the same staff/date/slot
        const clash = await Booking.findOne({
          _id: { $ne: booking._id },
          staffId: booking.staffId,
          date: newDate,
          timeSlot: newTimeSlot,
        });
        if (clash) {
          throw new Error(
            "This staff already has a booking at the selected time"
          );
        }

        changes.date = newDate;
        changes.timeSlot = newTimeSlot;
      }

      // Handle status updates
      if (updateData.status && updateData.status !== booking.status) {
        // Validate status transition
        const validTransitions = {
          Pending: ["Confirmed", "Cancelled"],
          Confirmed: ["Checked-In", "Cancelled"],
          "Checked-In": ["In-Service", "Cancelled"],
          "In-Service": ["Completed", "Cancelled"],
          Completed: [],
          Cancelled: [],
          "No-Show": [],
        };

        if (!validTransitions[booking.status].includes(updateData.status)) {
          throw new Error(
            `Invalid status transition from ${booking.status} to ${updateData.status}`
          );
        }

        changes.status = updateData.status;
      }

      // Update notes if provided
      if (updateData.notes !== undefined) {
        changes.notes = updateData.notes;
      }

      // Update payment status if provided
      if (updateData.paymentStatus) {
        changes.paymentStatus = updateData.paymentStatus;
      }

      const updatedBooking = await Booking.findByIdAndUpdate(
        bookingId,
        { $set: changes },
        { new: true, runValidators: true }
      );

      // Send update notification
      if (Object.keys(changes).length > 0) {
        await NotificationService.sendBookingUpdate(updatedBooking, changes);
      }

      return {
        success: true,
        data: updatedBooking,
        message: "Booking updated successfully",
      };
    } catch (error) {
      console.error("Error updating booking:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  // Cancel booking
  static async cancelBooking(bookingId, reason = "") {
    try {
      const booking = await Booking.findById(bookingId);

      if (!booking) {
        throw new Error("Booking not found");
      }

      // Enforce 3-hour cancellation policy
      const baseDate = new Date(booking.date);
      const appointment = new Date(
        `${baseDate.toDateString()} ${booking.timeSlot}`
      );
      const now = new Date();
      const hoursDiff =
        (appointment.getTime() - now.getTime()) / (1000 * 60 * 60);
      if (hoursDiff < 3) {
        throw new Error(
          "Bookings can only be cancelled at least 3 hours before the appointment time"
        );
      }

      const updatedBooking = await Booking.findByIdAndUpdate(
        bookingId,
        {
          $set: {
            status: "Cancelled",
            notes: booking.notes + `\nCancellation reason: ${reason}`,
          },
        },
        { new: true }
      );

      // Mock refund process
      console.log(`💳 Mock: Processing refund for booking ${bookingId}`);
      console.log(`   Amount: ${booking.price}`);
      console.log("✅ Mock: Refund processed successfully");

      // Send cancellation notification
      await NotificationService.sendCancellationNotification(
        updatedBooking,
        reason
      );

      return {
        success: true,
        data: updatedBooking,
        message: "Booking cancelled successfully",
      };
    } catch (error) {
      console.error("Error cancelling booking:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  // Permanently delete a booking (admin)
  static async deleteBooking(bookingId) {
    try {
      const booking = await Booking.findByIdAndDelete(bookingId);
      if (!booking) {
        throw new Error("Booking not found");
      }

      // Optionally: perform cleanup or notification here
      console.log(`Booking ${bookingId} permanently deleted by admin`);

      return {
        success: true,
        data: booking,
        message: "Booking deleted",
      };
    } catch (error) {
      console.error("Error deleting booking:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  // Get booking statistics
  static async getBookingStats(dateFrom, dateTo) {
    try {
      const matchStage = {};

      if (dateFrom || dateTo) {
        matchStage.createdAt = {};
        if (dateFrom) matchStage.createdAt.$gte = new Date(dateFrom);
        if (dateTo) matchStage.createdAt.$lte = new Date(dateTo);
      }

      const stats = await Booking.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            totalRevenue: {
              $sum: {
                $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$price", 0],
              },
            },
          },
        },
      ]);

      const totalBookings = await Booking.countDocuments(matchStage);
      const totalRevenue = stats.reduce(
        (sum, stat) => sum + stat.totalRevenue,
        0
      );

      return {
        success: true,
        data: {
          stats,
          totalBookings,
          totalRevenue,
        },
      };
    } catch (error) {
      console.error("Error fetching booking stats:", error);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }
}

export default BookingService;
