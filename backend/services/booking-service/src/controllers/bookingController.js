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
    const { key, name, duration, price } = req.body;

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

    const service = await ServiceModel.create({ key, name, duration, price });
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
    const service = await ServiceModel.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
      }
    );
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }
    res.status(200).json({ success: true, data: service });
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
    // Optionally, we could remove references from staff or bookings here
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
