const Settings = require("../models/Settings");

// Get all settings (there's only one global settings document)
const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();

    // If no settings exist, create default ones
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update settings (merge with existing)
const updateSettings = async (req, res) => {
  try {
    const {
      salonName,
      salonLogo,
      salonPhone,
      salonEmail,
      salonAddress,
      salonWhatsapp,
      timezone,
      currency,
      businessHours,
      customClosures,
      notificationSettings,
      paymentSettings,
      staffSettings,
    } = req.body;

    // Find existing settings or create new ones
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    // Update fields if provided
    if (salonName !== undefined) settings.salonName = salonName;
    if (salonLogo !== undefined) settings.salonLogo = salonLogo;
    if (salonPhone !== undefined) settings.salonPhone = salonPhone;
    if (salonEmail !== undefined) settings.salonEmail = salonEmail;
    if (salonAddress !== undefined) settings.salonAddress = salonAddress;
    if (salonWhatsapp !== undefined) settings.salonWhatsapp = salonWhatsapp;
    if (timezone !== undefined) settings.timezone = timezone;
    if (currency !== undefined) settings.currency = currency;

    if (businessHours !== undefined) {
      settings.businessHours = { ...settings.businessHours, ...businessHours };
    }

    if (customClosures !== undefined) {
      settings.customClosures = customClosures;
    }

    if (notificationSettings !== undefined) {
      settings.notificationSettings = {
        ...settings.notificationSettings,
        ...notificationSettings,
      };
    }

    if (paymentSettings !== undefined) {
      settings.paymentSettings = {
        ...settings.paymentSettings,
        ...paymentSettings,
      };
    }

    if (staffSettings !== undefined) {
      settings.staffSettings = {
        ...settings.staffSettings,
        ...staffSettings,
      };
    }

    await settings.save();

    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update only business hours
const updateBusinessHours = async (req, res) => {
  try {
    const { businessHours, customClosures } = req.body;

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    if (businessHours !== undefined) {
      settings.businessHours = { ...settings.businessHours, ...businessHours };
    }

    if (customClosures !== undefined) {
      settings.customClosures = customClosures;
    }

    await settings.save();

    res.status(200).json({
      success: true,
      message: "Business hours updated successfully",
      data: {
        businessHours: settings.businessHours,
        customClosures: settings.customClosures,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Check if a specific day and time is within business hours (considering custom closures)
const checkBusinessHours = async (req, res) => {
  try {
    const { dayOfWeek, time, date } = req.query;

    if (!dayOfWeek || !time) {
      return res.status(400).json({
        success: false,
        message: "dayOfWeek and time parameters are required",
      });
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    // Check if the date falls within a custom closure
    if (date) {
      const checkDate = new Date(date);
      const isClosed = settings.customClosures.some((closure) => {
        const startDate = new Date(closure.startDate);
        const endDate = new Date(closure.endDate);
        startDate.setUTCHours(0, 0, 0, 0);
        endDate.setUTCHours(23, 59, 59, 999);
        checkDate.setUTCHours(0, 0, 0, 0);
        return checkDate >= startDate && checkDate <= endDate;
      });

      if (isClosed) {
        return res.status(200).json({
          success: true,
          isOpen: false,
          isWithinHours: false,
          message: "Closed due to custom closure",
        });
      }
    }

    const dayKey = dayOfWeek.toLowerCase();
    const dayHours = settings.businessHours[dayKey];

    if (!dayHours) {
      return res.status(400).json({
        success: false,
        message: "Invalid day of week",
      });
    }

    const isOpen = dayHours.isOpen;
    const openingTime = dayHours.openingTime;
    const closingTime = dayHours.closingTime;

    // Convert time to minutes for comparison
    const [hours, minutes] = time.split(":").map(Number);
    const timeInMinutes = hours * 60 + minutes;

    const [openHours, openMinutes] = openingTime.split(":").map(Number);
    const openInMinutes = openHours * 60 + openMinutes;

    const [closeHours, closeMinutes] = closingTime.split(":").map(Number);
    const closeInMinutes = closeHours * 60 + closeMinutes;

    const isWithinHours =
      isOpen &&
      timeInMinutes >= openInMinutes &&
      timeInMinutes <= closeInMinutes;

    res.status(200).json({
      success: true,
      isOpen,
      isWithinHours,
      dayHours: {
        day: dayOfWeek,
        openingTime,
        closingTime,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getSettings,
  updateSettings,
  updateBusinessHours,
  checkBusinessHours,
};
