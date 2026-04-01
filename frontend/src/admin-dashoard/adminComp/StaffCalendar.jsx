import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Views, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";

import CalendarMini from "../../components/CalendarMini";
import BookingModal from "../../components/BookingModal";
import { getStaffColor } from "./staffColors";
import { THEME } from "../../config/theme";
import "./staffCalendar.css";

// Setup date-fns localizer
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

// --- UTILITY FUNCTIONS ---
function normalizeKey(str) {
  if (!str) return "";
  return String(str).trim().toLowerCase();
}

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
}

// --- CUSTOM EVENT COMPONENTS ---
const EventComponent = ({ event }) => {
  const svc = event.resource?.serviceName || "";
  const customer =
    event.resource?.customerName || event.resource?.userName || "";
  const staff = event.resource?.staffName || "";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      <span style={{ fontWeight: 600, fontSize: "12px" }}>{svc}</span>
      <span style={{ fontSize: "10px", opacity: 0.9 }}>{customer}</span>
      <span style={{ fontSize: "9px", opacity: 0.7 }}>{staff}</span>
    </div>
  );
};

// Custom Month Day Cell that shows count badge for multiple bookings
const CustomMonthDateCellWrapper = ({ children, value, bookingsByDate }) => {
  const dateKey = format(value, "yyyy-MM-dd");
  const bookingsOnDate = bookingsByDate[dateKey] || [];
  const hasMultiple = bookingsOnDate.length > 1;

  return (
    <div
      style={{
        position: "relative",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {children}
      {hasMultiple && (
        <div
          style={{
            position: "absolute",
            top: "4px",
            right: "4px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "22px",
            height: "22px",
            borderRadius: "50%",
            backgroundColor: "#e74c3c",
            color: "white",
            fontWeight: "bold",
            fontSize: "11px",
            zIndex: 10,
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          }}
          title={`${bookingsOnDate.length} bookings on this date`}
        >
          {bookingsOnDate.length}
        </div>
      )}
    </div>
  );
};

// --- MAIN COMPONENT ---
function StaffCalendar(props) {
  // --- State ---
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [calendarView, setCalendarView] = useState(Views.WEEK);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedStaff, setSelectedStaff] = useState(new Set());
  const [selectedDateBookings, setSelectedDateBookings] = useState([]);
  const [showBookingsModal, setShowBookingsModal] = useState(false);

  // --- Data ---
  const uniqueStaffList = props.staffList || [];
  const allEvents = (props.events || []).map((booking) => {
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

    return (events || []).filter(
      (e) =>
        e &&
        typeof e.title === "string" &&
        e.title.length > 0 &&
        e.start instanceof Date &&
        !isNaN(e.start.getTime()) &&
        e.end instanceof Date &&
        !isNaN(e.end.getTime()),
    );
  }, [allEvents, selectedStaff]);

  // Group bookings by date for month view
  const bookingsByDate = useMemo(() => {
    const grouped = {};
    filteredEvents.forEach((event) => {
      const dateKey = format(event.start, "yyyy-MM-dd");
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(event);
    });
    return grouped;
  }, [filteredEvents]);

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

  function handleEventClick(event) {
    if (!event || !event.resource) return;
    const { staffName, serviceName, customerName, userName, timeSlot, date } =
      event.resource;

    const enrichedBooking = {
      ...event.resource,
      userName: customerName || userName || "Guest",
      serviceName,
      staffName,
      timeSlot,
      date,
    };
    setSelectedBooking(enrichedBooking);
    setModalOpen(true);
  }

  // Handle month cell click to show all bookings for that date
  function handleDateCellClick(date) {
    const dateKey = format(date, "yyyy-MM-dd");
    const bookings = bookingsByDate[dateKey] || [];
    if (bookings.length > 0) {
      setSelectedDateBookings(bookings);
      setShowBookingsModal(true);
    }
  }

  // Custom event style getter - shows clearly in month view with count badge
  const eventPropGetter = (event, start, end, isSelected) => {
    const color =
      event.resource?.color || getStaffColor(event.resource?.staffName || "");

    // For month view, just return a smaller style - we'll show via MonthDateComponent
    if (calendarView === Views.MONTH) {
      return {
        style: {
          backgroundColor: color,
          borderColor: color,
          color: "#fff",
          borderRadius: 4,
          padding: "1px 3px",
          fontWeight: 600,
          fontSize: 10,
          boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
          margin: "1px 0",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          display: "block",
        },
      };
    }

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

  // Check if there are valid events
  const validEvents = useMemo(() => {
    return (filteredEvents || []).filter(
      (e) =>
        e &&
        typeof e.title === "string" &&
        e.title.length > 0 &&
        e.start instanceof Date &&
        !isNaN(e.start.getTime()) &&
        e.end instanceof Date &&
        !isNaN(e.end.getTime()),
    );
  }, [filteredEvents]);

  // Custom toolbar to ensure visibility
  const CustomToolbar = (toolbar) => {
    const goToToday = () => toolbar.onNavigate("TODAY");
    const label = () => {
      const date = new Date(toolbar.date);
      return (
        <span style={{ fontSize: "16px", fontWeight: "600" }}>
          {format(date, "MMMM yyyy")}
        </span>
      );
    };

    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          padding: "12px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => toolbar.onNavigate("PREV")}
            style={{
              padding: "8px 12px",
              backgroundColor: "var(--secondary)",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            ← Prev
          </button>
          <button
            onClick={goToToday}
            style={{
              padding: "8px 12px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Today
          </button>
          <button
            onClick={() => toolbar.onNavigate("NEXT")}
            style={{
              padding: "8px 12px",
              backgroundColor: "var(--secondary)",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Next →
          </button>
        </div>

        <div>{label()}</div>

        <div style={{ display: "flex", gap: "8px" }}>
          {toolbar.views.map((view) => (
            <button
              key={view}
              onClick={() => toolbar.onView(view)}
              style={{
                padding: "8px 14px",
                backgroundColor:
                  toolbar.view === view ? "var(--secondary)" : "white",
                color: toolbar.view === view ? "white" : "#333",
                border:
                  toolbar.view === view
                    ? `2px solid var(--secondary)`
                    : "2px solid #ddd",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "600",
                textTransform: "capitalize",
                fontSize: "12px",
              }}
            >
              {view}
            </button>
          ))}
        </div>
      </div>
    );
  };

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
              setCalendarView(Views.DAY);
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
                background:
                  THEME?.SECONDARY && THEME?.PRIMARY_DARK
                    ? `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.PRIMARY_DARK})`
                    : "linear-gradient(135deg, #667eea, #764ba2)",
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
                  key={staffId || staffName}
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
        {validEvents.length === 0 ? (
          <div
            style={{
              height: "600px",
              minHeight: "400px",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#888",
              fontSize: "16px",
            }}
          >
            No appointments to display. Create a booking to get started.
          </div>
        ) : (
          <Calendar
            localizer={localizer}
            events={validEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: "600px", minHeight: "400px", width: "100%" }}
            views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
            view={calendarView}
            onView={setCalendarView}
            date={selectedDate}
            onNavigate={setSelectedDate}
            components={{
              event: EventComponent,
              toolbar: CustomToolbar,
              dateCellWrapper: (props) => (
                <CustomMonthDateCellWrapper
                  {...props}
                  bookingsByDate={bookingsByDate}
                />
              ),
            }}
            eventPropGetter={eventPropGetter}
            onSelectEvent={(event) => {
              if (calendarView === Views.MONTH) {
                // In month view, show all bookings for that date
                const dateKey = format(event.start, "yyyy-MM-dd");
                const bookings = bookingsByDate[dateKey] || [];
                if (bookings.length > 1) {
                  setSelectedDateBookings(bookings);
                  setShowBookingsModal(true);
                } else {
                  handleEventClick(event);
                }
              } else {
                handleEventClick(event);
              }
            }}
            onSelectSlot={(slotInfo) => {
              if (calendarView === Views.MONTH && slotInfo && slotInfo.start) {
                handleDateCellClick(slotInfo.start);
              }
            }}
            selectable={calendarView === Views.MONTH}
            popup={false}
          />
        )}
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

      {/* Date Bookings Modal - for multiple bookings on a date */}
      {showBookingsModal && selectedDateBookings.length > 0 && (
        <>
          {/* Fullscreen backdrop overlay */}
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.95)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              zIndex: 999,
            }}
            onClick={() => setShowBookingsModal(false)}
          />
          {/* Centered modal container */}
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 1001,
              width: "90%",
              maxWidth: "500px",
              maxHeight: "80vh",
              backgroundColor: "white",
              borderRadius: "12px",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
              animation: "slideIn 0.3s ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid #e5e7eb",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#fafafa",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#1f2937",
                  }}
                >
                  Bookings for{" "}
                  {selectedDateBookings[0]?.start &&
                    format(selectedDateBookings[0].start, "MMMM d, yyyy")}
                </h2>
                <p
                  style={{
                    margin: "4px 0 0 0",
                    fontSize: "13px",
                    color: "#666",
                  }}
                >
                  {selectedDateBookings.length} booking
                  {selectedDateBookings.length !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={() => setShowBookingsModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#999",
                  fontSize: "20px",
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#333")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#999")}
              >
                ✕
              </button>
            </div>

            {/* Scrollable bookings list */}
            <div
              style={{
                padding: "16px",
                maxHeight: "400px",
                overflowY: "auto",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {selectedDateBookings.map((event, idx) => {
                const booking = event.resource || {};
                const serviceName = booking.serviceName || "Service";
                const staffName = booking.staffName || "Staff";
                const userName = event.title?.split("—")[0]?.trim() || "Guest";
                const startTime = format(event.start, "h:mm a");
                const endTime = format(event.end, "h:mm a");
                const status = booking.status || "Pending";

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      handleEventClick(event);
                      setShowBookingsModal(false);
                    }}
                    style={{
                      padding: "14px",
                      backgroundColor: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      borderLeftWidth: "4px",
                      borderLeftColor: event.resource?.color || "#999",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f0f4ff";
                      e.currentTarget.style.borderColor = "#d1d5db";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(0, 0, 0, 0.08)";
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#f9fafb";
                      e.currentTarget.style.borderColor = "#e5e7eb";
                      e.currentTarget.style.boxShadow = "none";
                      e.currentTarget.style.transform = "translateY(0)";
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "start",
                        gap: "8px",
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            color: "#1f2937",
                            fontSize: "15px",
                            marginBottom: "6px",
                          }}
                        >
                          {serviceName}
                        </div>
                        <div
                          style={{
                            fontSize: "13px",
                            color: "#666",
                            marginBottom: "4px",
                          }}
                        >
                          {userName}
                        </div>
                        <div
                          style={{
                            fontSize: "13px",
                            color: "#666",
                            marginBottom: "4px",
                          }}
                        >
                          {staffName}
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#999",
                            fontWeight: 500,
                          }}
                        >
                          {startTime} - {endTime}
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minWidth: "60px",
                        }}
                      >
                        <span
                          style={{
                            minWidth: "60px",
                            padding: "4px 8px",
                            fontSize: "12px",
                            fontWeight: 600,
                            borderRadius: "6px",
                            textAlign: "center",
                            backgroundColor:
                              status === "Confirmed"
                                ? "#d1fae5"
                                : status === "Cancelled"
                                  ? "#fee2e2"
                                  : "#fef3c7",
                            color:
                              status === "Confirmed"
                                ? "#065f46"
                                : status === "Cancelled"
                                  ? "#7f1d1d"
                                  : "#92400e",
                          }}
                        >
                          {status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div
              style={{
                padding: "16px 24px",
                borderTop: "1px solid #e5e7eb",
                textAlign: "right",
                backgroundColor: "#fafafa",
              }}
            >
              <button
                onClick={() => setShowBookingsModal(false)}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#f3f4f6",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#1f2937",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#e5e7eb";
                  e.currentTarget.style.borderColor = "#d1d5db";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#f3f4f6";
                  e.currentTarget.style.borderColor = "#e5e7eb";
                }}
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default StaffCalendar;
