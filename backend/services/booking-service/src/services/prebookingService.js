import Prebooking from "../models/Prebooking.js";
import Booking from "../models/Booking.js";
import ServiceModel from "../models/Service.js";
import mongoose from "mongoose";

class PrebookingService {
  // Create a prebooking; check conflicts against existing bookings and prebookings
  static async createPrebooking({ userId, date, items }) {
    try {
      if (!date) throw new Error("Date is required");
      if (!items || !Array.isArray(items) || items.length === 0)
        throw new Error("At least one service item is required");

      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);

      const conflicts = [];

      // Helper to check conflicts for a given date
      const checkConflictsForDate = async (d) => {
        const found = [];
        for (const it of items) {
          const q = {
            date: d,
            timeSlot: it.timeSlot,
          };
          // Conflict if same service/time OR same staff/time
          q.$or = [{ serviceId: it.serviceId }];
          if (it.staffId) q.$or.push({ staffId: it.staffId });

          const existing = await Booking.findOne(q).lean();
          if (existing) found.push({ item: it, existing });

          // Also check existing prebookings (to avoid double prebook)
          if (!existing) {
            const preQ = {
              date: d,
              items: {
                $elemMatch: { timeSlot: it.timeSlot, serviceId: it.serviceId },
              },
            };
            const preExisting = await Prebooking.findOne(preQ).lean();
            if (preExisting) found.push({ item: it, existing: preExisting });
          }
        }
        return found;
      };

      const foundNow = await checkConflictsForDate(targetDate);
      if (foundNow.length) {
        // find next available combined date (search next 30 days)
        let suggestion = null;
        const maxDays = 30;
        for (let i = 1; i <= maxDays; i++) {
          const d = new Date(targetDate);
          d.setDate(d.getDate() + i);
          d.setHours(0, 0, 0, 0);
          const conflictsOnD = await checkConflictsForDate(d);
          if (conflictsOnD.length === 0) {
            suggestion = d;
            break;
          }
        }

        return {
          success: false,
          message: "Conflicts detected",
          conflicts: foundNow.map((f) => ({
            serviceId: f.item.serviceId,
            timeSlot: f.item.timeSlot,
          })),
          suggestion,
        };
      }

      // Compute total price by resolving service prices
      let total = 0;
      const itemsWithPrice = [];
      for (const it of items) {
        let svc = null;
        try {
          const maybeObjectId =
            it.serviceId && mongoose.Types.ObjectId.isValid(it.serviceId);
          if (maybeObjectId)
            svc = await ServiceModel.findById(it.serviceId).lean();
          if (!svc)
            svc = await ServiceModel.findOne({
              $or: [{ key: it.serviceId }, { name: it.serviceId }],
            }).lean();
        } catch (e) {
          svc = null;
        }
        const price = (svc && svc.price) || it.price || 0;
        total += Number(price || 0);
        itemsWithPrice.push({
          ...it,
          price,
          payment: it.payment || "Not Paid",
        });
      }

      // No conflicts - create prebooking
      const pre = new Prebooking({
        userId: userId || null,
        date: targetDate,
        items: itemsWithPrice,
        totalPrice: total,
      });
      const saved = await pre.save();
      return { success: true, data: saved };
    } catch (error) {
      console.error("PrebookingService.createPrebooking error", error);
      return {
        success: false,
        message: error.message || "Failed to create prebooking",
      };
    }
  }

  static async getPrebookings(filters = {}) {
    try {
      const { userId, dateFrom, dateTo } = filters;
      const q = {};
      if (userId) q.userId = userId;
      if (dateFrom || dateTo) {
        q.date = {};
        if (dateFrom) q.date.$gte = new Date(dateFrom);
        if (dateTo) q.date.$lte = new Date(dateTo);
      }
      const prebookings = await Prebooking.find(q).sort({ date: 1 }).lean();
      return { success: true, data: prebookings };
    } catch (error) {
      console.error("PrebookingService.getPrebookings error", error);
      return { success: false, message: error.message };
    }
  }

  // Update a specific item within a prebooking
  static async updatePrebookingItem({ prebookingId, itemIndex, updates }) {
    try {
      if (!mongoose.Types.ObjectId.isValid(prebookingId)) {
        return {
          success: false,
          message: "Invalid prebooking ID format",
        };
      }

      if (itemIndex === undefined || itemIndex === null || itemIndex < 0) {
        return {
          success: false,
          message: "Invalid item index",
        };
      }

      const prebook = await Prebooking.findById(prebookingId);
      if (!prebook) {
        return {
          success: false,
          message: "Prebooking not found",
        };
      }

      if (itemIndex >= prebook.items.length) {
        return {
          success: false,
          message: "Item index out of range",
        };
      }

      // Update only the specified fields
      const item = prebook.items[itemIndex];
      if (updates.payment) item.payment = updates.payment;
      if (updates.serviceId) item.serviceId = updates.serviceId;
      if (updates.staffId !== undefined) item.staffId = updates.staffId;
      if (updates.timeSlot) item.timeSlot = updates.timeSlot;

      await prebook.save();
      return { success: true, data: prebook };
    } catch (error) {
      console.error("PrebookingService.updatePrebookingItem error", error);
      return { success: false, message: error.message };
    }
  }
}

export default PrebookingService;
