import BookingService from "../services/bookingService.js";
import AvailabilityService from "../services/availabilityService.js";
import ServiceModel from "../models/Service.js";
import StaffModel from "../models/Staff.js";
import mongoose from "mongoose";
import ServiceCollectionModel from "../models/ServiceCollection.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";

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
      console.debug(
        "[booking-service] getBookings called; requestedStaffId=",
        requestedStaffId,
      );
      console.debug(
        "[booking-service] incoming Authorization header:",
        authHeader,
      );
      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "Authentication required to view staff bookings",
        });
      }

      try {
        // Build user-service base URL and ensure it includes the `/api` prefix
        const rawUserService =
          process.env.CUSTOMER_SERVICE_URL || "http://localhost:4002";
        const USER_SERVICE =
          rawUserService.replace(/\/$/, "") +
          (rawUserService.endsWith("/api") ? "" : "/api");

        // Forward the Authorization header and request JSON to the correct profile endpoint
        const profileRes = await fetch(`${USER_SERVICE}/auth/profile`, {
          method: "GET",
          headers: {
            Authorization: authHeader,
            Accept: "application/json",
          },
        });
        console.debug(
          "[booking-service] profileRes.status:",
          profileRes.status,
        );
        let profileJson;
        try {
          profileJson = await profileRes.json();
        } catch (e) {
          const txt = await profileRes.text().catch(() => "<no-body>");
          console.error(
            "[booking-service] failed to parse profile response as JSON. body:",
            txt,
          );
          return res
            .status(500)
            .json({ success: false, message: "Failed to verify profile" });
        }
        if (
          !profileRes.ok ||
          !profileJson ||
          !profileJson.success ||
          !profileJson.user
        ) {
          // Try to surface a useful message from user-service if available
          const msg = (profileJson && profileJson.message) || "Invalid token";
          return res
            .status(profileRes.status === 200 ? 401 : profileRes.status)
            .json({
              success: false,
              message: msg,
            });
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
            ].join(",")} ]`,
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
      // Attach human-friendly service and staff names to each booking when available
      try {
        const bookings = result.data.bookings || [];
        const serviceIds = [
          ...new Set(bookings.map((b) => b.serviceId).filter(Boolean)),
        ];
        const staffIds = [
          ...new Set(bookings.map((b) => b.staffId).filter(Boolean)),
        ];

        // Split identifiers into ObjectId-like and non-ObjectId (business keys)
        const objectServiceIds = serviceIds.filter((id) =>
          mongoose.Types.ObjectId.isValid(String(id)),
        );
        const nonObjectServiceIds = serviceIds.filter(
          (id) => !mongoose.Types.ObjectId.isValid(String(id)),
        );

        const serviceQuery = [];
        if (nonObjectServiceIds.length)
          serviceQuery.push({ key: { $in: nonObjectServiceIds } });
        if (objectServiceIds.length)
          serviceQuery.push({ _id: { $in: objectServiceIds } });

        const services = serviceQuery.length
          ? await ServiceModel.find({ $or: serviceQuery }).lean()
          : [];

        // For staff identifiers, allow matching by business `staffId` or by Mongo _id
        const objectStaffIds = staffIds.filter((id) =>
          mongoose.Types.ObjectId.isValid(String(id)),
        );
        const nonObjectStaffIds = staffIds.filter(
          (id) => !mongoose.Types.ObjectId.isValid(String(id)),
        );

        const staffQuery = { $or: [] };
        if (nonObjectStaffIds.length)
          staffQuery.$or.push({ staffId: { $in: nonObjectStaffIds } });
        if (objectStaffIds.length)
          staffQuery.$or.push({ _id: { $in: objectStaffIds } });

        const staffs = staffQuery.$or.length
          ? await StaffModel.find(staffQuery).lean()
          : [];

        const serviceMap = services.reduce((acc, s) => {
          if (s._id) acc[String(s._id)] = s.name || s.key || s._id;
          if (s.key) acc[String(s.key)] = s.name || s.key;
          return acc;
        }, {});

        const staffMap = staffs.reduce((acc, s) => {
          if (s.staffId) acc[String(s.staffId)] = s.name || s.staffId;
          if (s._id) acc[String(s._id)] = s.name || s.staffId || s._id;
          return acc;
        }, {});

        // Attach names if not already in database
        bookings.forEach((b) => {
          // Attach service name
          b.serviceName =
            b.serviceName || serviceMap[String(b.serviceId)] || null;

          // If staffName is not set in database, try to resolve it
          if (!b.staffName && b.staffId && b.staffId !== "unassigned") {
            const staffIdStr = String(b.staffId).trim();

            // First check database records
            if (staffMap[staffIdStr]) {
              b.staffName = staffMap[staffIdStr];
            }
            // Then check static catalog
            else if (
              AvailabilityService.staffMembers &&
              AvailabilityService.staffMembers[staffIdStr]
            ) {
              const staticStaff = AvailabilityService.staffMembers[staffIdStr];
              b.staffName = staticStaff.name || staffIdStr;
            }
          }

          // Use stored customerName or fall back to name field
          if (!b.customerName && b.name) {
            b.customerName = b.name;
          }
        });

        result.data.bookings = bookings;
      } catch (e) {
        console.warn("Failed to attach service/staff names to bookings", e);
      }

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
      req.body.reason,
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
      durationMinutes,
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
    console.log("📡 [getServiceCatalog] API called");

    // Try to read persisted services and staff from DB; fall back to static catalog
    const servicesFromDb = await ServiceModel.find({}).lean();
    const staffFromDb = await StaffModel.find({}).lean();

    console.log("📊 [getServiceCatalog] DB Query Results:");
    console.log("  - Services found:", servicesFromDb.length);
    console.log("  - Staff found:", staffFromDb.length);
    console.log(
      "  - Services data:",
      JSON.stringify(servicesFromDb, null, 2).substring(0, 200),
    );
    console.log(
      "  - Staff data:",
      JSON.stringify(staffFromDb, null, 2).substring(0, 200),
    );

    if (servicesFromDb.length || staffFromDb.length) {
      console.log("✅ [getServiceCatalog] Returning DB data");
      res.status(200).json({
        success: true,
        data: {
          services: servicesFromDb,
          staff: staffFromDb,
        },
      });
      return;
    }

    console.log("ℹ️ [getServiceCatalog] No DB data, returning static catalog");
    console.log(
      "  - Static services count:",
      AvailabilityService.serviceCatalog.length,
    );
    console.log(
      "  - Static staff count:",
      AvailabilityService.staffMembers.length,
    );

    res.status(200).json({
      success: true,
      data: {
        services: AvailabilityService.serviceCatalog,
        staff: AvailabilityService.staffMembers,
      },
    });
  } catch (error) {
    console.error("❌ [getServiceCatalog] Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Admin: create a new service
export const createService = async (req, res) => {
  try {
    const {
      key,
      name,
      duration,
      price,
      staffIds: staffIdsRaw,
      collectionId,
      description,
    } = req.body;

    // Normalize staffIds: frontend may send a JSON string when using FormData
    let staffIds = [];
    if (Array.isArray(staffIdsRaw)) {
      staffIds = staffIdsRaw;
    } else if (typeof staffIdsRaw === "string" && staffIdsRaw.trim()) {
      try {
        const parsed = JSON.parse(staffIdsRaw);
        if (Array.isArray(parsed)) staffIds = parsed;
      } catch (e) {
        // ignore parse error and fall back to empty array
      }
    }

    if (!key || !name || !duration || !price) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    if (!collectionId) {
      return res
        .status(400)
        .json({ success: false, message: "Collection ID is required" });
    }

    // Verify collection exists
    const collection = await ServiceCollectionModel.findById(collectionId);
    if (!collection) {
      return res
        .status(404)
        .json({ success: false, message: "Collection not found" });
    }

    const existing = await ServiceModel.findOne({ key });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Service key already exists" });
    }

    // Handle image upload if provided
    let imageUrl = null;
    let imagePublicId = null;

    if (req.file) {
      try {
        // Convert buffer to base64 data URI for Cloudinary
        const dataURI = `data:${
          req.file.mimetype
        };base64,${req.file.buffer.toString("base64")}`;
        const uploadResult = await uploadToCloudinary(
          dataURI,
          "saloon/services",
          `service_${key}`,
        );
        imageUrl = uploadResult.url;
        imagePublicId = uploadResult.publicId;
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError);
        return res.status(400).json({
          success: false,
          message: "Failed to upload image. " + uploadError.message,
        });
      }
    }

    const service = await ServiceModel.create({
      key,
      name,
      duration,
      price,
      description: description || "",
      staffIds,
      collectionId,
      imageUrl,
      imagePublicId,
    });

    // If staffIds were provided, ensure each Staff document has this service in its services list
    try {
      const sids = Array.isArray(staffIds) ? staffIds : [];
      if (sids.length) {
        await StaffModel.updateMany(
          { staffId: { $in: sids } },
          { $addToSet: { services: key } },
        );
      }
    } catch (e) {
      console.warn(
        "Failed to sync service -> staff relations after createService",
        e,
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
    // Normalize updates.staffIds: when FormData is used, this may be a JSON string
    if (typeof updates.staffIds === "string" && updates.staffIds.trim()) {
      try {
        const parsed = JSON.parse(updates.staffIds);
        if (Array.isArray(parsed)) updates.staffIds = parsed;
      } catch (e) {
        // leave as-is on parse error
      }
    }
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

    // Handle image upload if provided
    if (req.file) {
      try {
        // Delete old image if it exists
        if (service.imagePublicId) {
          await deleteFromCloudinary(service.imagePublicId);
        }

        // Upload new image
        const dataURI = `data:${
          req.file.mimetype
        };base64,${req.file.buffer.toString("base64")}`;
        const uploadResult = await uploadToCloudinary(
          dataURI,
          "saloon/services",
          `service_${service.key}`,
        );
        updates.imageUrl = uploadResult.url;
        updates.imagePublicId = uploadResult.publicId;
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError);
        return res.status(400).json({
          success: false,
          message: "Failed to upload image. " + uploadError.message,
        });
      }
    }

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
          { $addToSet: { services: updatedService.key } },
        );
      }
      if (toRemove.length) {
        await StaffModel.updateMany(
          { staffId: { $in: toRemove } },
          { $pull: { services: updatedService.key } },
        );
      }
    } catch (e) {
      console.warn(
        "Failed to sync service -> staff relations after updateService",
        e,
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

    // Delete image from Cloudinary if it exists
    if (service.imagePublicId) {
      try {
        await deleteFromCloudinary(service.imagePublicId);
      } catch (e) {
        console.warn("Failed to delete image from Cloudinary:", e);
      }
    }

    // Remove this service key from any Staff.services arrays
    try {
      await StaffModel.updateMany(
        { services: service.key },
        { $pull: { services: service.key } },
      );
    } catch (e) {
      console.warn(
        "Failed to remove service key from staff documents after deleteService",
        e,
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
    const { staffId, name, services, email, phone, role, isActive } = req.body;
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
      email: email || "",
      phone: phone || "",
      role: role || "Staff",
      services: services || [],
      isActive: typeof isActive === "boolean" ? isActive : true,
    });

    // Ensure Service documents include this staffId where applicable
    try {
      const svcKeys = Array.isArray(services) ? services : [];
      if (svcKeys.length) {
        await ServiceModel.updateMany(
          { key: { $in: svcKeys } },
          { $addToSet: { staffIds: staffId } },
        );
      }
    } catch (e) {
      console.warn(
        "Failed to sync staff -> service relations after createStaff",
        e,
      );
    }

    res.status(201).json({ success: true, data: staff });
  } catch (error) {
    console.error("createStaff error", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Admin: update staff by id
export const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      services,
      email,
      phone,
      role,
      staffId: newStaffId,
      isActive,
    } = req.body;

    const staff = await StaffModel.findById(id);
    if (!staff)
      return res.status(404).json({ success: false, message: "Not found" });

    const oldServices = Array.isArray(staff.services) ? staff.services : [];
    const newServices = Array.isArray(services) ? services : oldServices;

    // Keep track of old staffId to sync Service.staffIds if it changes
    const oldStaffId = staff.staffId;

    // Validate staffId uniqueness if it's being changed
    if (newStaffId !== undefined && newStaffId !== oldStaffId) {
      const exists = await StaffModel.findOne({ staffId: newStaffId });
      if (exists && String(exists._id) !== String(staff._id)) {
        return res
          .status(400)
          .json({ success: false, message: "Staff ID already exists" });
      }
      staff.staffId = newStaffId;
    }

    staff.name = name !== undefined ? name : staff.name;
    staff.email = email !== undefined ? email : staff.email;
    staff.phone = phone !== undefined ? phone : staff.phone;
    staff.role = role !== undefined ? role : staff.role;
    staff.services = newServices;
    if (typeof isActive === "boolean") staff.isActive = isActive;

    const updatedStaff = await staff.save();

    // Sync Service.staffIds arrays: add staffId to newly assigned services, remove from unassigned
    try {
      const toAdd = newServices.filter((k) => !oldServices.includes(k));
      const toRemove = oldServices.filter((k) => !newServices.includes(k));

      // Add new staffId to newly assigned services
      if (toAdd.length) {
        await ServiceModel.updateMany(
          { key: { $in: toAdd } },
          { $addToSet: { staffIds: updatedStaff.staffId } },
        );
      }

      // Remove this staffId from services that were unassigned
      if (toRemove.length) {
        await ServiceModel.updateMany(
          { key: { $in: toRemove } },
          { $pull: { staffIds: updatedStaff.staffId } },
        );
      }

      // If staffId changed, remove oldStaffId from any Service documents
      if (newStaffId !== undefined && newStaffId !== oldStaffId) {
        try {
          await ServiceModel.updateMany(
            { staffIds: oldStaffId },
            { $pull: { staffIds: oldStaffId } },
          );
          // Ensure the updated staffId is present on currently assigned services
          if (
            Array.isArray(updatedStaff.services) &&
            updatedStaff.services.length
          ) {
            await ServiceModel.updateMany(
              { key: { $in: updatedStaff.services } },
              { $addToSet: { staffIds: updatedStaff.staffId } },
            );
          }
        } catch (e) {
          console.warn(
            "Failed to fully sync staffId changes across services",
            e,
          );
        }
      }
    } catch (e) {
      console.warn(
        "Failed to sync staff -> service relations after updateStaff",
        e,
      );
    }

    return res.status(200).json({ success: true, data: updatedStaff });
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
    // Remove this staffId from any Service.staffIds arrays
    try {
      await ServiceModel.updateMany(
        { staffIds: staff.staffId },
        { $pull: { staffIds: staff.staffId } },
      );
    } catch (e) {
      console.warn(
        "Failed to remove staffId from services after deleteStaff",
        e,
      );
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
      req.query.dateTo,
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
      (m) => m.default,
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
      (m) => m.default,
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
      (m) => m.default,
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

// Service Collections Controllers

export const createServiceCollection = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Collection name is required" });
    }

    const collection = await ServiceCollectionModel.create({
      name: name.trim(),
    });

    res.status(201).json({ success: true, data: collection });
  } catch (error) {
    console.error("createServiceCollection error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllServiceCollections = async (req, res) => {
  try {
    const collections = await ServiceCollectionModel.find({}).sort({
      createdAt: 1,
    });

    // Fetch services for each collection
    const collectionsWithServices = await Promise.all(
      collections.map(async (collection) => {
        const services = await ServiceModel.find({
          collectionId: collection._id,
        }).lean();
        return {
          ...collection.toObject(),
          services,
        };
      }),
    );

    res.status(200).json({ success: true, data: collectionsWithServices });
  } catch (error) {
    console.error("getAllServiceCollections error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateServiceCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Collection name is required" });
    }

    const collection = await ServiceCollectionModel.findByIdAndUpdate(
      id,
      { name: name.trim() },
      { new: true },
    );

    if (!collection) {
      return res
        .status(404)
        .json({ success: false, message: "Collection not found" });
    }

    res.status(200).json({ success: true, data: collection });
  } catch (error) {
    console.error("updateServiceCollection error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteServiceCollection = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if collection has services
    const serviceCount = await ServiceModel.countDocuments({
      collectionId: id,
    });

    if (serviceCount > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete collection with services. Delete services first.",
      });
    }

    const collection = await ServiceCollectionModel.findByIdAndDelete(id);

    if (!collection) {
      return res
        .status(404)
        .json({ success: false, message: "Collection not found" });
    }

    res.status(200).json({
      success: true,
      message: "Collection deleted",
    });
  } catch (error) {
    console.error("deleteServiceCollection error", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
