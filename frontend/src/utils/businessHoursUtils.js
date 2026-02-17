/**
 * Utility functions for business hours validation
 */

/**
 * Get the day of week name from a date string (YYYY-MM-DD format)
 */
export const getDayOfWeek = (dateString) => {
  // Parse YYYY-MM-DD as local date (avoid timezone shift caused by Z/UTC parsing)
  const parts = String(dateString)
    .split("-")
    .map((s) => parseInt(s, 10));
  if (parts.length < 3 || parts.some((p) => Number.isNaN(p))) {
    const fallback = new Date(dateString);
    return [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ][fallback.getDay()];
  }
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  return days[date.getDay()];
};

/**
 * Check if a time is within business hours
 * @param {Object} businessHours - The business hours object from settings
 * @param {string} dateString - The date in YYYY-MM-DD format
 * @param {string} timeString - The time in HH:mm format or slot range in HH:mm-HH:mm format
 * @returns {Object} { isOpen: boolean, isWithinHours: boolean, dayHours: object }
 */
export const isWithinBusinessHours = (
  businessHours,
  dateString,
  timeString
) => {
  const dayOfWeek = getDayOfWeek(dateString);
  const dayHours = businessHours[dayOfWeek];

  if (!dayHours) {
    return {
      isOpen: false,
      isWithinHours: false,
      dayHours: null,
    };
  }

  const isOpen = dayHours.isOpen;
  if (!isOpen) {
    return {
      isOpen: false,
      isWithinHours: false,
      dayHours,
    };
  }

  // Extract start time from slot range if it contains a dash (e.g., "09:00-10:00" -> "09:00")
  const timeToCheck = timeString.includes("-")
    ? timeString.split("-")[0]
    : timeString;

  // Convert time to minutes for comparison
  const [hours, minutes] = timeToCheck.split(":").map(Number);

  // Handle invalid time format
  if (isNaN(hours) || isNaN(minutes)) {
    return {
      isOpen: false,
      isWithinHours: false,
      dayHours,
    };
  }

  const timeInMinutes = hours * 60 + minutes;

  const [openHours, openMinutes] = dayHours.openingTime.split(":").map(Number);
  const openInMinutes = openHours * 60 + openMinutes;

  const [closeHours, closeMinutes] = dayHours.closingTime
    .split(":")
    .map(Number);
  const closeInMinutes = closeHours * 60 + closeMinutes;

  const isWithinHours =
    timeInMinutes >= openInMinutes && timeInMinutes <= closeInMinutes;

  return {
    isOpen,
    isWithinHours,
    dayHours,
  };
};

/**
 * Get formatted day name for display
 */
export const formatDayName = (dayOfWeek) => {
  const dayMap = {
    sunday: "Sunday",
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
  };
  return dayMap[dayOfWeek.toLowerCase()] || dayOfWeek;
};

/**
 * Get formatted time range for a day
 */
export const formatBusinessHours = (dayHours) => {
  if (!dayHours.isOpen) {
    return "Closed";
  }
  return `${dayHours.openingTime} - ${dayHours.closingTime}`;
};

/**
 * Validate if a booking date is not in the past
 */
export const isValidBookingDate = (dateString) => {
  const parts = String(dateString)
    .split("-")
    .map((s) => parseInt(s, 10));
  if (parts.length >= 3 && !parts.some((p) => Number.isNaN(p))) {
    const [y, m, d] = parts;
    const bookingDate = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return bookingDate >= today;
  }
  const bookingDate = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return bookingDate >= today;
};

/**
 * Check if a date falls within custom closure dates
 */
export const isInCustomClosure = (dateString, customClosures = []) => {
  if (!customClosures || customClosures.length === 0) {
    return false;
  }

  const parts = String(dateString)
    .split("-")
    .map((s) => parseInt(s, 10));
  let checkDate;
  if (parts.length >= 3 && !parts.some((p) => Number.isNaN(p))) {
    const [y, m, d] = parts;
    checkDate = new Date(y, m - 1, d);
  } else {
    checkDate = new Date(dateString);
  }
  checkDate.setHours(0, 0, 0, 0);

  return customClosures.some((closure) => {
    const startDate = new Date(closure.startDate);
    const endDate = new Date(closure.endDate);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    return checkDate >= startDate && checkDate <= endDate;
  });
};

/**
 * Get custom closure reason if date is in closure
 */
export const getClosureReason = (dateString, customClosures = []) => {
  if (!customClosures || customClosures.length === 0) {
    return null;
  }

  const parts = String(dateString)
    .split("-")
    .map((s) => parseInt(s, 10));
  let checkDate;
  if (parts.length >= 3 && !parts.some((p) => Number.isNaN(p))) {
    const [y, m, d] = parts;
    checkDate = new Date(y, m - 1, d);
  } else {
    checkDate = new Date(dateString);
  }
  checkDate.setHours(0, 0, 0, 0);

  const closure = customClosures.find((closure) => {
    const startDate = new Date(closure.startDate);
    const endDate = new Date(closure.endDate);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    return checkDate >= startDate && checkDate <= endDate;
  });

  return closure ? closure.reason : null;
};

/**
 * Get available days for booking (next N days within business hours)
 */
export const getAvailableBookingDays = (
  businessHours,
  daysAhead = 30,
  customClosures = []
) => {
  const availableDays = [];
  const today = new Date();

  for (let i = 0; i < daysAhead; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);

    // Format as YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    // Check if date is in custom closure
    if (isInCustomClosure(dateString, customClosures)) {
      continue;
    }

    const dayOfWeek = getDayOfWeek(dateString);
    const dayHours = businessHours[dayOfWeek];

    if (dayHours && dayHours.isOpen) {
      availableDays.push({
        dateString,
        dayOfWeek,
        date,
        hours: dayHours,
      });
    }
  }

  return availableDays;
};
