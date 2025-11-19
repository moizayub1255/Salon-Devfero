import BookingService from "../services/bookingService.js";
import AvailabilityService from "../services/availabilityService.js";
import ServiceModel from "../models/Service.js";
import StaffModel from "../models/Staff.js";

export const createBooking = async (req, res) => {
  try {
    const result = await BookingService.createBooking(req.body);

    if (result.success) {
      res.status(201).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    // If client is requesting bookings for a specific staffId, enforce that
    // a logged-in staff user may only request their own bookings.
    const requestedStaffId = req.query.staffId;
    if (requestedStaffId) {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "Authentication required to view staff bookings",
        });
      }

      try {
        const USER_SERVICE =
          process.env.USER_SERVICE_API || "http://localhost:4002/api";

        // Ensure a fetch implementation is available (Node 18+ has global fetch).
        let doFetch = typeof fetch !== "undefined" ? fetch : null;
        if (!doFetch) {
          try {
            const nf = await import("node-fetch");
            doFetch = nf.default || nf;
          } catch (ie) {
            console.error("No fetch available and failed to import node-fetch", ie);
            return res.status(500).json({
              success: false,
              message:
                "Server configuration error: fetch not available. Please install node-fetch or upgrade Node.",
            });
          }
        }

        const profileRes = await doFetch(`${USER_SERVICE}/auth/profile`, {
          headers: { Authorization: authHeader },
        });

        if (!profileRes || !profileRes.ok) {
          // Try to read response text for debugging
          let bodyText = null;
          try {
            bodyText = await profileRes.text();
          } catch (t) {}
          console.error(
            `User service profile check failed: status=${profileRes && profileRes.status}`,
            bodyText
          );
          return res
            .status(401)
            .json({ success: false, message: "Invalid token or user profile not found" });
        }

        let profileJson = null;
        try {
          profileJson = await profileRes.json();
        } catch (pj) {
          console.error("Failed to parse profile response as JSON", pj);
          return res
            .status(500)
            .json({ success: false, message: "User service returned invalid response" });
        }

        if (!profileJson.success || !profileJson.user) {
          return res
            .status(401)
            .json({ success: false, message: "Invalid token" });
        }

        const user = profileJson.user;
        // Allow staff to fetch their own bookings. Also allow admins.
        const role = (user.role || "").toString().toLowerCase();
        if (role !== "staff" && role !== "admin") {
          return res.status(403).json({ success: false, message: "Forbidden" });
        }

        // Accept either the business `staffId` or the user's id/_id as a valid identifier
        const userIdentifiers = new Set([
          String(user.staffId || "").trim(),
          String(user.id || "").trim(),
          String(user._id || "").trim(),
        ]);

        if (!userIdentifiers.has(String(requestedStaffId))) {
          console.warn(
            `Unauthorized staff booking access attempt. requested=${requestedStaffId} allowed=[${[
              ...userIdentifiers,
            ].join(",")} ]`
          );
          return res.status(403).json({ success: false, message: "Forbidden" });
        }
      } catch (e) {
        console.error("Error verifying staff profile", e);
        return res
          .status(500)
          .json({ success: false, message: "Internal server error" });
      }
    }

    const result = await BookingService.getBookings(req.query);

    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getBooking = async (req, res) => {
  try {
    const result = await BookingService.getBookingById(req.params.id);

    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data,
      });
    } else {
      res.status(404).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateBooking = async (req, res) => {
  try {
    const result = await BookingService.updateBooking(req.params.id, req.body);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const result = await BookingService.cancelBooking(
      req.params.id,
      req.body.reason
    );

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Admin: permanently delete a booking
export const deleteBooking = async (req, res) => {
  try {
    const result = await BookingService.deleteBooking(req.params.id);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } else {
      res.status(400).json({ success: false, message: result.message });
    }
  } catch (error) {
    console.error("deleteBooking error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getAvailability = async (req, res) => {
  try {
    const { staffId, date, serviceId, duration } = req.query;

    if (!staffId || !date) {
      return res.status(400).json({
        success: false,
        message: "staffId and date are required parameters",
      });
    }

    // Determine duration: prefer serviceId, fallback to duration param, default 60
    let durationMinutes = parseInt(duration) || 60;
    if (serviceId) {
      try {
        const svc = await ServiceModel.findOne({ key: serviceId }).lean();
        if (svc?.duration) durationMinutes = svc.duration;
      } catch {}
    }

    const availableSlots = await AvailabilityService.getAvailableSlots(
      staffId,
      date,
      durationMinutes
    );

    res.status(200).json({
      success: true,
      data: {
        staffId,
        date,
        availableSlots,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getServiceCatalog = async (req, res) => {
  try {
    // Try to read persisted services and staff from DB; fall back to static catalog
    const servicesFromDb = await ServiceModel.find({}).lean();
    const staffFromDb = await StaffModel.find({}).lean();

    if (servicesFromDb.length || staffFromDb.length) {
      res.status(200).json({
        success: true,
        data: {
          services: servicesFromDb,
          staff: staffFromDb,
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        services: AvailabilityService.serviceCatalog,
        staff: AvailabilityService.staffMembers,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Admin: create a new service
export const createService = async (req, res) => {
  try {
    const { key, name, duration, price, staffIds } = req.body;

    if (!key || !name || !duration || !price) {
      return res
        .status(400)
        .json({ success: false, message: "Missing fields" });
    }

    const existing = await ServiceModel.findOne({ key });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Service key already exists" });
    }

    const service = await ServiceModel.create({
      key,
      name,
      duration,
      price,
      staffIds: Array.isArray(staffIds) ? staffIds : [],
    });

    // If staffIds were provided, ensure each Staff document has this service in its services list
    try {
      const sids = Array.isArray(staffIds) ? staffIds : [];
      if (sids.length) {
        await StaffModel.updateMany(
          { staffId: { $in: sids } },
          { $addToSet: { services: key } }
        );
      }
    } catch (e) {
      console.warn(
        "Failed to sync service -> staff relations after createService",
        e
      );
    }

    res.status(201).json({ success: true, data: service });
  } catch (error) {
    console.error("createService error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Admin: update a service by id
export const updateService = async (req, res) => {
  try {
    const updates = req.body;
    // Load current service to compute diffs for staff assignment sync
    const service = await ServiceModel.findById(req.params.id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    const oldStaffIds = Array.isArray(service.staffIds) ? service.staffIds : [];
    const newStaffIds = Array.isArray(updates.staffIds)
      ? updates.staffIds
      : oldStaffIds;

    // Apply updates to service
    service.set({ ...updates, staffIds: newStaffIds });
    const updatedService = await service.save();

    // Sync staff documents: add service key to newly assigned staff
    try {
      const toAdd = newStaffIds.filter((id) => !oldStaffIds.includes(id));
      const toRemove = oldStaffIds.filter((id) => !newStaffIds.includes(id));

      if (toAdd.length) {
        await StaffModel.updateMany(
          { staffId: { $in: toAdd } },
          { $addToSet: { services: updatedService.key } }
        );
      }
      if (toRemove.length) {
        await StaffModel.updateMany(
          { staffId: { $in: toRemove } },
          { $pull: { services: updatedService.key } }
        );
      }
    } catch (e) {
      console.warn(
        "Failed to sync service -> staff relations after updateService",
        e
      );
    }

    res.status(200).json({ success: true, data: updatedService });
  } catch (error) {
    console.error("updateService error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Admin: delete a service by id
export const deleteService = async (req, res) => {
  try {
    const service = await ServiceModel.findByIdAndDelete(req.params.id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }

    // Remove this service key from any Staff.services arrays
    try {
      await StaffModel.updateMany(
        { services: service.key },
        { $pull: { services: service.key } }
      );
    } catch (e) {
      console.warn(
        "Failed to remove service key from staff documents after deleteService",
        e
      );
    }

    res.status(200).json({ success: true, message: "Service deleted" });
  } catch (error) {
    console.error("deleteService error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Admin: create staff member
export const createStaff = async (req, res) => {
  try {
    const { staffId, name, services } = req.body;
    if (!staffId || !name) {
      return res
        .status(400)
        .json({ success: false, message: "Missing fields" });
    }

    const existing = await StaffModel.findOne({ staffId });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Staff ID already exists" });
    }

    const staff = await StaffModel.create({
      staffId,
      name,
      services: services || [],
    });
    res.status(201).json({ success: true, data: staff });
  } catch (error) {
    console.error("createStaff error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Admin: update staff by id
export const updateStaff = async (req, res) => {
  try {
    const updates = req.body;
    const staff = await StaffModel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    if (!staff) {
      return res
        .status(404)
        .json({ success: false, message: "Staff not found" });
    }
    res.status(200).json({ success: true, data: staff });
  } catch (error) {
    console.error("updateStaff error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Admin: delete staff by id
export const deleteStaff = async (req, res) => {
  try {
    const staff = await StaffModel.findByIdAndDelete(req.params.id);
    if (!staff) {
      return res
        .status(404)
        .json({ success: false, message: "Staff not found" });
    }
    res.status(200).json({ success: true, message: "Staff deleted" });
  } catch (error) {
    console.error("deleteStaff error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getBookingStats = async (req, res) => {
  try {
    const result = await BookingService.getBookingStats(
      req.query.dateFrom,
      req.query.dateTo
    );

    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Walk-in Customer Payment handlers
export const createWalkInPayment = async (req, res) => {
  try {
    const { staffId, clientName, serviceTaken, amountReceived, notes } =
      req.body;

    if (
      !staffId ||
      !clientName ||
      !serviceTaken ||
      amountReceived === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: staffId, clientName, serviceTaken, amountReceived",
      });
    }

    if (amountReceived < 0) {
      return res.status(400).json({
        success: false,
        message: "Amount received cannot be negative",
      });
    }

    const WalkInCustomer = await import("../models/WalkInCustomer.js").then(
      (m) => m.default
    );

    const walkInCustomer = new WalkInCustomer({
      staffId,
      clientName,
      serviceTaken,
      amountReceived,
      notes: notes || "",
    });

    await walkInCustomer.save();

    res.status(201).json({
      success: true,
      message: "Walk-in payment recorded successfully",
      data: walkInCustomer,
    });
  } catch (error) {
    console.error("createWalkInPayment error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getWalkInPayments = async (req, res) => {
  try {
    // accept staffId from either query or route params
    const { limit = 50, skip = 0 } = req.query;
    const staffId = req.query.staffId || req.params.staffId;

    const WalkInCustomer = await import("../models/WalkInCustomer.js").then(
      (m) => m.default
    );

    let filter = {};
    if (staffId) filter.staffId = staffId;

    const payments = await WalkInCustomer.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await WalkInCustomer.countDocuments(filter);

    // Attach staff name to each payment for admin view
    if (payments.length) {
      const staffIds = [...new Set(payments.map((p) => p.staffId))];
      const staffs = await StaffModel.find({
        staffId: { $in: staffIds },
      }).lean();
      const staffMap = staffs.reduce((acc, s) => {
        acc[s.staffId] = s.name;
        return acc;
      }, {});

      for (const p of payments) {
        p.staffName = staffMap[p.staffId] || null;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        payments,
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
      },
    });
  } catch (error) {
    console.error("getWalkInPayments error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllWalkInPayments = async (req, res) => {
  try {
    const { limit = 100, skip = 0 } = req.query;

    const WalkInCustomer = await import("../models/WalkInCustomer.js").then(
      (m) => m.default
    );

    const payments = await WalkInCustomer.find({})
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await WalkInCustomer.countDocuments({});

    // Attach staff name to each payment
    if (payments.length) {
      const staffIds = [...new Set(payments.map((p) => p.staffId))];
      const staffs = await StaffModel.find({
        staffId: { $in: staffIds },
      }).lean();
      const staffMap = staffs.reduce((acc, s) => {
        acc[s.staffId] = s.name;
        return acc;
      }, {});

      for (const p of payments) {
        p.staffName = staffMap[p.staffId] || null;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        payments,
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
      },
    });
  } catch (error) {
    console.error("getAllWalkInPayments error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
