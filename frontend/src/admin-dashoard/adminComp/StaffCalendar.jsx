// Utility to normalize keys (case-insensitive, trimmed)
function normalizeKey(str) {
  if (!str) return "";
  return String(str).trim().toLowerCase();
}
function StaffCalendar(props) {
  // Style calendar events based on staff color
  const eventPropGetter = (event) => {
    const color =
      event.resource?.color || getStaffColor(event.resource?.staffName || "");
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
  // Custom event rendering for react-big-calendar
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
  // --- State ---
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [calendarView, setCalendarView] = useState(Views.WEEK);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedStaff, setSelectedStaff] = useState(new Set());
  const calendarRef = useRef(null);

  // --- Data ---
  const rawBookings = props.bookings || [];
  const uniqueStaffList = props.staffList || [];
  const allEvents = (props.events || []).map((booking) => {
    // Defensive conversion to calendar event
    const { start, end } = parseBookingToEventTimes(booking);
    return {
      ...booking,
      start: new Date(start),
      end: new Date(end),
      title: booking.serviceName || booking.title || "Appointment",
      resource: booking,
    };
  });

  // --- Filtering ---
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
    // Strictly filter for valid events
    return (events || []).filter(
      (e) =>
        e &&
        typeof e.title === "string" &&
        e.title.length > 0 &&
        e.start instanceof Date &&
        e.end instanceof Date,
    );
  }, [allEvents, selectedStaff]);

  // --- Handlers ---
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
  function handleUnselectAll() {
    setSelectedStaff(new Set());
  }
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

  // --- UI ---
  return (
    <div className="staff-calendar-grid">
      {/* Left Sidebar: Mini Calendar + Staff List */}
      <aside className="staff-calendar-sidebar">
        {/* Mini Calendar Section */}
        <div className="sidebar-section">
          <CalendarMini
            selectedDate={selectedDate}
            onDateSelect={(date) => {
              setSelectedDate(date);
              setCalendarView("day");
            }}
          />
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
        {/* Main Calendar */}
        {(() => {
          // Final strict filter for valid events
          const validEvents = (filteredEvents || []).filter(
            (e) =>
              e &&
              typeof e.title === "string" &&
              e.title.length > 0 &&
              e.start instanceof Date &&
              !isNaN(e.start) &&
              e.end instanceof Date &&
              !isNaN(e.end),
          );
          if (filteredEvents.length !== validEvents.length) {
            console.error(
              "Invalid events filtered out before rendering Calendar:",
              filteredEvents.filter(
                (e) =>
                  !e ||
                  typeof e.title !== "string" ||
                  !e.title.length ||
                  !(e.start instanceof Date) ||
                  isNaN(e.start) ||
                  !(e.end instanceof Date) ||
                  isNaN(e.end),
              ),
            );
          }
          if (validEvents.length === 0) {
            return (
              <div
                style={{
                  height: 600,
                  minHeight: 400,
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#888",
                }}
              >
                No valid appointments to display.
              </div>
            );
          }
          return (
            <Calendar
              localizer={localizer}
              events={validEvents}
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
              date={selectedDate}
              onNavigate={setSelectedDate}
              components={{
                event: EventComponent,
              }}
              eventPropGetter={eventPropGetter}
              onSelectEvent={handleEventClick}
              popup
              toolbar
              selectable={false}
            />
          );
        })()}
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
import React, { useEffect, useMemo, useRef, useState } from "react";
// Error boundary component to catch runtime errors
class StaffCalendarErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    // Log error for debugging
    console.error("StaffCalendar error boundary caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ color: "red", padding: 32, textAlign: "center" }}>
          <h2>An error occurred in the Appointments tab.</h2>
          <div style={{ marginTop: 16, fontSize: 16 }}>
            {this.state.error?.toString() || "Unknown error"}
          </div>
          <div style={{ marginTop: 24, color: "#888" }}>
            Please reload the page or contact support.
            <br />
            <button
              style={{ marginTop: 16, padding: "8px 24px", fontSize: 16 }}
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
/** @jsxImportSource react */
import CalendarMini from "../../components/CalendarMini";
// ...existing code...
// ...existing code...
// ErrorBoundary for catching calendar errors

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
  let dateStr = booking.date;
  if (!dateStr || typeof dateStr !== "string") {
    dateStr = new Date().toISOString().split("T")[0];
  }
  if (dateStr.includes("T")) {
    dateStr = dateStr.split("T")[0];
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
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
          <CalendarMini
            selectedDate={selectedDate}
            onDateSelect={(date) => {
              setSelectedDate(date);
              setCalendarView("day");
            }}
          />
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

        {/* Main Calendar */}
        {(() => {
          // Final strict filter for valid events
          const validEvents = (filteredEvents || []).filter(
            (e) =>
              e &&
              typeof e.title === "string" &&
              e.title.length > 0 &&
              e.start instanceof Date &&
              !isNaN(e.start) &&
              e.end instanceof Date &&
              !isNaN(e.end),
          );
          if (filteredEvents.length !== validEvents.length) {
            console.error(
              "Invalid events filtered out before rendering Calendar:",
              filteredEvents.filter(
                (e) =>
                  !e ||
                  typeof e.title !== "string" ||
                  !e.title.length ||
                  !(e.start instanceof Date) ||
                  isNaN(e.start) ||
                  !(e.end instanceof Date) ||
                  isNaN(e.end),
              ),
            );
          }
          if (validEvents.length === 0) {
            return (
              <div
                style={{
                  height: 600,
                  minHeight: 400,
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#888",
                }}
              >
                No valid appointments to display.
              </div>
            );
          }
          return (
            <Calendar
              localizer={localizer}
              events={validEvents}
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
              date={selectedDate}
              onNavigate={setSelectedDate}
              components={{
                event: EventComponent,
              }}
              eventPropGetter={eventPropGetter}
              onSelectEvent={handleEventClick}
              popup
              toolbar
              selectable={false}
            />
          );
        })()}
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
