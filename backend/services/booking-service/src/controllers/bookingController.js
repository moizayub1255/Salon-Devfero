import BookingService from "../services/bookingService.js";
import AvailabilityService from "../services/availabilityService.js";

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
    const { staffId, date } = req.query;

    if (!staffId || !date) {
      return res.status(400).json({
        success: false,
        message: "staffId and date are required parameters",
      });
    }

    const availableSlots = await AvailabilityService.getAvailableSlots(
      staffId,
      date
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
