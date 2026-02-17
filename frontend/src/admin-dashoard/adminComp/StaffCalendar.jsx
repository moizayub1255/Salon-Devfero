import React, { useEffect, useMemo, useRef, useState } from "react";
// ...existing code...
// ...existing code...
// ErrorBoundary for catching calendar errors
class CalendarErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    // You can log error here
    // console.error("Calendar error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ color: "red", padding: 16 }}>
          An error occurred in the calendar. Please reload or contact support.
        </div>
      );
    }
    return this.props.children;
  }
}

import { Calendar, Views, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
const locales = {
  "en-US": enUS,
};
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});
import "./staffCalendar.css";
import BookingModal from "../../components/BookingModal";
import { getStaffColor } from "./staffColors";
import { THEME } from "../../config/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

/**
 * Converts a booking's date and timeSlot into proper ISO start/end times
 * Handles various edge cases and ensures compatibility with all calendar views
 */
function parseBookingToEventTimes(booking, serviceDurationMinutes = 60) {
  // Always return a valid ISO start/end for calendar
  let dateStr = booking.date;
  if (!dateStr || typeof dateStr !== "string") {
    dateStr = new Date().toISOString().split("T")[0];
  }
  if (dateStr.includes("T")) {
    dateStr = dateStr.split("T")[0];
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    // fallback to today
    dateStr = new Date().toISOString().split("T")[0];
  }
  const timeSlot = (booking.timeSlot || "").trim();
  let startTime = "09:00";
  let endTime = null;
  if (timeSlot) {
    const parts = timeSlot.split("-").map((p) => p.trim());
    if (/^\d{1,2}:\d{2}/.test(parts[0])) {
      startTime = parts[0];
    }
    if (parts[1] && /^\d{1,2}:\d{2}/.test(parts[1])) {
      endTime = parts[1];
    }
  }
  let startDateTime = new Date(`${dateStr}T${startTime}:00`);
  let endDateTime;
  if (endTime) {
    endDateTime = new Date(`${dateStr}T${endTime}:00`);
  } else {
    endDateTime = new Date(
      startDateTime.getTime() + serviceDurationMinutes * 60 * 1000,
    );
  }
  // If invalid, fallback to today 09:00
  if (isNaN(startDateTime.getTime())) {
    startDateTime = new Date();
    startDateTime.setHours(9, 0, 0, 0);
    endDateTime = new Date(
      startDateTime.getTime() + serviceDurationMinutes * 60 * 1000,
    );
  }
  return {
    start: startDateTime.toISOString(),
    end: endDateTime.toISOString(),
  };
}

/**
 * Generate unique event ID from booking
 */
function getEventId(booking) {
  if (booking.id) return String(booking.id);
  if (booking._id) return String(booking._id);
  return `booking_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get staff name from booking with fallbacks
 */
function getStaffNameFromBooking(booking, staffUsers = [], usersById = {}) {
  // Direct staffName field
  if (booking.staffName) return booking.staffName;

  // Try to find in staffUsers
  const staffId = booking.staffId || booking.staff;
  if (staffId && staffUsers.length > 0) {
    const staff = staffUsers.find(
      (s) =>
        String(s._id) === String(staffId) ||
        String(s.id) === String(staffId) ||
        String(s.staffId) === String(staffId),
    );
    if (staff) return staff.name || staff.fullName || staff.displayName || "";
  }

  // Try to find in usersById
  if (staffId && usersById[staffId]) {
    return (
      usersById[staffId].name ||
      usersById[staffId].fullName ||
      usersById[staffId].displayName ||
      ""
    );
  }

  return staffId || "Unknown Staff";
}

function StaffCalendar({
  staffUsers = [],
  services = [],
  usersById = {},
  events: initialEventsProp = null,
  rawBookings = null,
}) {
  const calendarRef = useRef(null);
  const miniRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [calendarView, setCalendarView] = useState("timeGridWeek");
  const [selectedStaff, setSelectedStaff] = useState(() => new Set());
  const [todayDate, setTodayDate] = useState(() => {
    const today = new Date();
    return today.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  });

  // Normalize keys for consistent matching
  const normalizeKey = (v) =>
    (v || "")
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  // Get unique staff list
  const uniqueStaffList = useMemo(() => {
    const seen = new Map();
    (staffUsers || []).forEach((s) => {
      const key =
        s.staffId || s._id || s.id || s.name || `staff_${Math.random()}`;
      if (!seen.has(String(key))) {
        seen.set(String(key), s);
      }
    });
    return Array.from(seen.values());
  }, [staffUsers]);

  /**
   * Convert raw bookings to calendar events
   * Ensures all events have proper start/end times for all views
   */
  const allEvents = useMemo(() => {
    let bookingsToProcess = [];
    if (initialEventsProp && Array.isArray(initialEventsProp)) {
      bookingsToProcess = initialEventsProp;
    } else if (Array.isArray(rawBookings)) {
      bookingsToProcess = rawBookings;
    }
    const events = bookingsToProcess.map((booking, index) => {
      if (!booking) return null;
      const id = getEventId(booking);
      const staffName = getStaffNameFromBooking(booking, staffUsers, usersById);
      const customerName = booking.userName || booking.name || "Guest";
      // Get service duration
      const serviceDuration = (() => {
        const serviceId = booking.serviceId;
        const service = (services || []).find(
          (s) =>
            String(s._id) === String(serviceId) ||
            String(s.id) === String(serviceId) ||
            String(s.key) === String(serviceId),
        );
        return (service && service.duration) || 60;
      })();
      // Always get valid times
      const times = parseBookingToEventTimes(booking, serviceDuration);
      const color = getStaffColor(staffName);
      // Defensive: ensure all required fields
      let title = `${booking.serviceName || "Booking"} - ${customerName}`;
      if (
        !id ||
        !times.start ||
        !times.end ||
        !title ||
        typeof title !== "string" ||
        !title.trim()
      )
        return null;
      return {
        id,
        title,
        start: new Date(times.start),
        end: new Date(times.end),
        resource: {
          booking,
          staffName,
          customerName,
          staffId: booking.staffId || booking.staff || "",
          serviceName: booking.serviceName || "",
          color,
        },
        allDay: false,
      };
    });
    // Remove any null/undefined/invalid events
    return events.filter((e) => e && e.title && e.start && e.end);
  }, [rawBookings, initialEventsProp, services, staffUsers, usersById]);

  /**
   * Filter events based on selected staff
   * If no staff selected, show all events
   */
  const filteredEvents = useMemo(() => {
    let events = [];
    if (!selectedStaff || selectedStaff.size === 0) {
      events = allEvents;
    } else {
      events = allEvents.filter((event) => {
        if (!event) return false;
        const staffName = event.resource?.staffName || "";
        const staffId = event.resource?.staffId || "";
        const staffNameKey = normalizeKey(staffName);
        const staffIdKey = normalizeKey(staffId);
        return selectedStaff.has(staffNameKey) || selectedStaff.has(staffIdKey);
      });
    }
    // Filter out any events missing required fields or with undefined/null
    const validEvents = (events || []).filter(
      (e) =>
        e &&
        typeof e.title === "string" &&
        e.title.length > 0 &&
        e.start &&
        e.end,
    );
    if (validEvents.length !== (events || []).length) {
      // Log for debugging
      console.warn(
        "Filtered out invalid events:",
        (events || []).filter((e) => !e || !e.title || !e.start || !e.end),
      );
    }
    return validEvents;
  }, [allEvents, selectedStaff]);

  /**
   * Update events when raw bookings change
   */
  useEffect(() => {
    // Events are automatically updated via useMemo
  }, [rawBookings]);

  /**
   * Toggle staff selection
   */
  function toggleStaff(staffName) {
    setSelectedStaff((prev) => {
      const next = new Set(prev);
      const key = normalizeKey(staffName);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  }

  /**
   * Deselect all staff
   */
  function handleUnselectAll() {
    setSelectedStaff(new Set());
  }

  /**
   * Handle mini calendar date click
   */
  function handleMiniDateClick(arg) {
    const cal = calendarRef.current?.getApi();
    if (cal) {
      cal.gotoDate(arg.date);
    }

    // Update displayed date
    const newDate = new Date(arg.date);
    setTodayDate(
      newDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
  }

  /**
   * Custom event rendering - simpler and more robust
   */
  const eventPropGetter = (event) => {
    const color = event.resource?.color || "#888";
    return {
      style: {
        backgroundColor: color,
        borderColor: color,
        color: "#fff",
        borderRadius: 6,
        padding: "2px 4px",
        fontWeight: 600,
        fontSize: 12,
        boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
      },
    };
  };

  const EventComponent = ({ event }) => {
    const svc = event.resource?.serviceName || "";
    const staff = event.resource?.staffName || "";
    const customer = event.resource?.customerName || "";
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        <span style={{ fontWeight: 600 }}>{svc}</span>
        <span style={{ fontSize: 11, opacity: 0.9 }}>{customer}</span>
        <span style={{ fontSize: 10, opacity: 0.7 }}>{staff}</span>
      </div>
    );
  };

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Track and control calendar view (already declared above)
  // const [calendarView, setCalendarView] = useState(Views.WEEK);

  // Log filtered events when they change
  useEffect(() => {
    console.log(
      "[StaffCalendar] Filtered Events Changed:",
      filteredEvents.length,
    );
    if (filteredEvents.length > 0) {
      console.log(
        "[StaffCalendar] First 3 events:",
        filteredEvents.slice(0, 3).map((e) => ({
          title: e.title,
          start: e.start,
          end: e.end,
          backgroundColor: e.backgroundColor,
        })),
      );
    }
  }, [filteredEvents]);

  /**
   * Handle event click
   */
  function handleEventClick({ event }) {
    if (!event || !event.resource) return;
    const { booking, staffName, serviceName, customerName } = event.resource;
    const enrichedBooking = {
      ...booking,
      userName: customerName,
      serviceName,
      staffName,
    };
    setSelectedBooking(enrichedBooking);
    setModalOpen(true);
  }

  return (
    <div className="staff-calendar-grid">
      {/* Left Sidebar: Mini Calendar + Staff List */}
      <aside className="staff-calendar-sidebar">
        {/* Mini Calendar Section */}
        <div className="sidebar-section">
          <div className="mini-calendar-header">
            <button
              onClick={() => miniRef.current?.getApi()?.prev()}
              className="mini-nav-btn"
              title="Previous month"
            >
              ◀
            </button>
            <div className="mini-calendar-month-title">{todayDate}</div>
            <button
              onClick={() => miniRef.current?.getApi()?.next()}
              className="mini-nav-btn"
              title="Next month"
            >
              ▶
            </button>
          </div>
          <div className="mini-calendar">
            {/* Mini calendar will be replaced with React Big Calendar or a suitable alternative */}
          </div>
        </div>

        {/* Staff List Section */}
        <div className="sidebar-section">
          <div className="staff-section-header">
            <h3 className="sidebar-title">Staff</h3>
            <button
              onClick={handleUnselectAll}
              className="unselect-all-btn"
              title="Unselect all staff"
              style={{
                background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.PRIMARY_DARK})`,
              }}
            >
              Unselect All
            </button>
          </div>
          <div className="staff-list">
            {uniqueStaffList.map((staff) => {
              const staffId = staff.staffId || staff._id || staff.id;
              const staffName = staff.name || staff.fullName || "Unknown";
              const color = getStaffColor(staffName);
              const normalizedName = normalizeKey(staffName);
              const isSelected = selectedStaff.has(normalizedName);

              return (
                <div
                  key={staffId}
                  className={`staff-item-bar ${isSelected ? "selected" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => toggleStaff(staffName)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleStaff(staffName);
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    className="staff-checkbox"
                    checked={isSelected}
                    onChange={() => toggleStaff(staffName)}
                    aria-label={`Select ${staffName}`}
                  />
                  <span className="staff-name-text">{staffName}</span>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right Main Area: Big Calendar with Views */}
      <main className="staff-calendar-main">
        {/* View Control Buttons */}
        <div className="calendar-toolbar">
          <div className="view-buttons">
            <button
              onClick={() => setCalendarView(Views.MONTH)}
              className={`view-btn${calendarView === Views.MONTH ? " active" : ""}`}
              title="Month view"
            >
              Month
            </button>
            <button
              onClick={() => setCalendarView(Views.WEEK)}
              className={`view-btn${calendarView === Views.WEEK ? " active" : ""}`}
              title="Week view"
            >
              Week
            </button>
            <button
              onClick={() => setCalendarView(Views.DAY)}
              className={`view-btn${calendarView === Views.DAY ? " active" : ""}`}
              title="Day view"
            >
              Day
            </button>
            <button
              onClick={() => setCalendarView(Views.AGENDA)}
              className={`view-btn${calendarView === Views.AGENDA ? " active" : ""}`}
              title="List view"
            >
              List
            </button>
          </div>
        </div>

        {(() => {
          console.log(
            "[StaffCalendar] About to render calendar with",
            filteredEvents.length,
            "events",
          );
          if (filteredEvents.length > 0) {
            console.log(
              "[StaffCalendar] First 5 event times:",
              filteredEvents.slice(0, 5).map((e) => ({
                title: e.title,
                start: e.start,
                end: e.end,
              })),
            );
          }
        })()}

        {/* Main Calendar */}
        <CalendarErrorBoundary>
          <Calendar
            localizer={localizer}
            events={filteredEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 600, minHeight: 400, width: "100%" }}
            views={{
              month: true,
              week: true,
              day: true,
              agenda: true,
            }}
            view={calendarView}
            onView={setCalendarView}
            components={{
              event: EventComponent,
            }}
            eventPropGetter={eventPropGetter}
            onSelectEvent={handleEventClick}
            popup
            toolbar
            selectable={false}
          />
        </CalendarErrorBoundary>
      </main>

      {/* Booking Details Modal */}
      <BookingModal
        open={modalOpen}
        booking={selectedBooking}
        onClose={() => {
          setModalOpen(false);
          setSelectedBooking(null);
        }}
      />
    </div>
  );
}

export default StaffCalendar;
