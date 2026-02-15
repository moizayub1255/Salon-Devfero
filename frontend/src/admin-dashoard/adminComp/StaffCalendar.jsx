import React, { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import "./staffCalendar.css";
import BookingModal from "../../components/BookingModal";
import { getStaffColor } from "./staffColors";
import { THEME } from "../../config/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

/**
 * Converts a booking's date and timeSlot into proper ISO start/end times
 * Handles various edge cases and ensures compatibility with all FullCalendar views
 */
function parseBookingToEventTimes(booking, serviceDurationMinutes = 60) {
  try {
    // Ensure we have a valid date
    if (!booking.date) {
      console.warn(
        "[parseBookingToEventTimes] No booking date provided:",
        booking,
      );
      throw new Error("No booking date provided");
    }

    let dateStr = booking.date;

    // If date is ISO format with time/timezone, extract just the date part
    if (dateStr.includes("T")) {
      dateStr = dateStr.split("T")[0];
    }

    // Ensure YYYY-MM-DD format
    if (!dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      console.warn(
        "[parseBookingToEventTimes] Invalid date format:",
        dateStr,
        "from booking:",
        booking,
      );
      throw new Error("Invalid date format: " + dateStr);
    }

    // Parse timeSlot if available
    const timeSlot = (booking.timeSlot || "").trim();

    if (timeSlot) {
      // Split by hyphen to get start and end times
      const parts = timeSlot.split("-").map((p) => p.trim());
      const startTime = parts[0];
      const endTime = parts[1] || null;

      if (startTime && /^\d{1,2}:\d{2}/.test(startTime)) {
        // Parse start time - use local time (not UTC)
        const startDateTime = new Date(`${dateStr}T${startTime}:00`);

        if (!isNaN(startDateTime.getTime())) {
          let endDateTime;

          if (endTime && /^\d{1,2}:\d{2}/.test(endTime)) {
            // Use provided end time
            endDateTime = new Date(`${dateStr}T${endTime}:00`);
          } else {
            // Calculate end time from duration
            endDateTime = new Date(
              startDateTime.getTime() + serviceDurationMinutes * 60 * 1000,
            );
          }

          const result = {
            start: startDateTime.toISOString(),
            end: endDateTime.toISOString(),
          };

          return result;
        }
      }
    }

    // Fallback: If no valid timeSlot, place at 09:00 AM
    const defaultStart = new Date(`${dateStr}T09:00:00`);
    const defaultEnd = new Date(
      defaultStart.getTime() + serviceDurationMinutes * 60 * 1000,
    );

    console.log(
      "[parseBookingToEventTimes] Using fallback time 09:00 for booking:",
      booking.id,
      "date:",
      dateStr,
      "timeSlot:",
      booking.timeSlot,
    );

    return {
      start: defaultStart.toISOString(),
      end: defaultEnd.toISOString(),
    };
  } catch (error) {
    // Ultimate fallback
    const now = new Date();
    now.setHours(9, 0, 0, 0);
    const end = new Date(now.getTime() + 60 * 60 * 1000);
    console.warn(
      "[StaffCalendar] Error parsing booking times, using fallback:",
      error,
      "booking:",
      booking,
    );
    return {
      start: now.toISOString(),
      end: end.toISOString(),
    };
  }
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
      return initialEventsProp;
    }

    if (Array.isArray(rawBookings)) {
      bookingsToProcess = rawBookings;
    }

    const events = bookingsToProcess.map((booking, index) => {
      const id = getEventId(booking);
      const staffName = getStaffNameFromBooking(booking, staffUsers, usersById);

      // Get customer name from booking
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

      // Parse times - this is critical for day/week/today views
      const times = parseBookingToEventTimes(booking, serviceDuration);

      const color = getStaffColor(staffName);

      const eventObj = {
        id,
        title: `${booking.serviceName || "Booking"} - ${customerName}`,
        start: times.start,
        end: times.end,
        backgroundColor: color,
        borderColor: color,
        textColor: "#ffffff",
        allDay: false,
        display: "block",
        extendedProps: {
          booking,
          staffName,
          customerName,
          staffId: booking.staffId || booking.staff || "",
          serviceName: booking.serviceName || "",
        },
      };

      console.log(`[StaffCalendar] Event ${index}:`, {
        id: eventObj.id,
        title: eventObj.title,
        start: eventObj.start,
        end: eventObj.end,
        customer: customerName,
        staff: staffName,
        service: booking.serviceName,
      });

      return eventObj;
    });

    console.log(
      "[StaffCalendar] Raw Bookings:",
      Array.isArray(rawBookings) ? rawBookings.length : 0,
    );
    console.log("[StaffCalendar] Created Events:", events.length, events);
    return events;
  }, [rawBookings, initialEventsProp, services, staffUsers, usersById]);

  /**
   * Filter events based on selected staff
   * If no staff selected, show all events
   */
  const filteredEvents = useMemo(() => {
    if (!selectedStaff || selectedStaff.size === 0) {
      console.log(
        "[StaffCalendar] No staff selected, showing all",
        allEvents.length,
        "events",
      );
      return allEvents;
    }

    const filtered = allEvents.filter((event) => {
      const staffName = event.extendedProps.staffName || "";
      const staffId = event.extendedProps.staffId || "";

      const staffNameKey = normalizeKey(staffName);
      const staffIdKey = normalizeKey(staffId);

      return selectedStaff.has(staffNameKey) || selectedStaff.has(staffIdKey);
    });

    console.log(
      "[StaffCalendar] With staff filter - filtered",
      filtered.length,
      "from",
      allEvents.length,
      "events",
    );
    return filtered;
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
  function eventContent(arg) {
    const information = arg.event.extendedProps || {};
    const serviceName = information.serviceName || "Booking";
    const customerName = information.customerName || "Guest";
    const staffName = information.staffName || "Staff";

    return (
      <div
        style={{
          padding: "2px 3px",
          fontSize: "0.7rem",
          lineHeight: "1.2",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
        }}
      >
        <div style={{ fontWeight: "600", marginBottom: "1px" }}>
          {serviceName}
        </div>
        <div style={{ opacity: 0.95, fontSize: "0.65rem" }}>{customerName}</div>
        <div style={{ opacity: 0.8, fontSize: "0.6rem" }}>{staffName}</div>
      </div>
    );
  }

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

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
  function handleEventClick(info) {
    const booking = info.event.extendedProps.booking || {};

    const enrichedBooking = {
      ...booking,
      userName: booking.userName || booking.name || "Guest",
      serviceName:
        info.event.extendedProps.serviceName ||
        booking.serviceName ||
        "Service",
      staffName:
        info.event.extendedProps.staffName || booking.staffName || "Staff",
      date: booking.date
        ? new Date(booking.date).toLocaleDateString()
        : info.event.startStr,
      time: booking.timeSlot || "N/A",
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
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              height="auto"
              dateClick={handleMiniDateClick}
              headerToolbar={{ left: "", center: "", right: "" }}
              dayHeaderFormat={{ weekday: "narrow" }}
              ref={miniRef}
            />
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
              onClick={() =>
                calendarRef.current?.getApi()?.changeView("dayGridMonth")
              }
              className="view-btn"
              title="Month view"
            >
              Month
            </button>
            <button
              onClick={() =>
                calendarRef.current?.getApi()?.changeView("timeGridWeek")
              }
              className="view-btn"
              title="Week view"
            >
              Week
            </button>
            <button
              onClick={() =>
                calendarRef.current?.getApi()?.changeView("timeGridDay")
              }
              className="view-btn"
              title="Day view"
            >
              Day
            </button>
            <button
              onClick={() =>
                calendarRef.current?.getApi()?.changeView("listWeek")
              }
              className="view-btn"
              title="List view"
            >
              List
            </button>
          </div>
          <div className="goto-controls">
            <button
              onClick={() => calendarRef.current?.getApi()?.today()}
              className="nav-btn"
              title="Go to today"
            >
              Today
            </button>
            <button
              onClick={() => calendarRef.current?.getApi()?.prev()}
              className="nav-btn"
              title="Previous"
            >
              ◀
            </button>
            <button
              onClick={() => calendarRef.current?.getApi()?.next()}
              className="nav-btn"
              title="Next"
            >
              ▶
            </button>
          </div>
        </div>

        {console.log(
          "[StaffCalendar] About to render FullCalendar with",
          filteredEvents.length,
          "events",
        )}

        {/* Main Calendar */}
        <FullCalendar
          ref={calendarRef}
          plugins={[
            dayGridPlugin,
            timeGridPlugin,
            interactionPlugin,
            listPlugin,
          ]}
          initialView="dayGridMonth"
          headerToolbar={false}
          events={filteredEvents}
          eventContent={eventContent}
          eventClick={handleEventClick}
          selectable={true}
          eventDidMount={(info) => {
            console.log(
              "[StaffCalendar] eventDidMount - Event:",
              info.event.title,
            );
            try {
              // Get colors from event
              const bg = info.event.backgroundColor || "#6b7280";
              const border = info.event.borderColor || bg;
              const fg = info.event.textColor || "#ffffff";

              // Apply to the main element
              info.el.style.backgroundColor = bg;
              info.el.style.borderColor = border;
              info.el.style.color = fg;
              info.el.style.display = "block";
              info.el.style.visibility = "visible";

              // Apply to main content area
              const mainEl = info.el.querySelector(".fc-event-main");
              if (mainEl) {
                mainEl.style.backgroundColor = bg;
                mainEl.style.borderColor = border;
                mainEl.style.color = fg;
                mainEl.style.display = "block";
                mainEl.style.visibility = "visible";
              }

              // Ensure title is visible
              const titleEl = info.el.querySelector(".fc-event-title");
              if (titleEl) {
                titleEl.style.color = fg;
                titleEl.style.display = "block";
              }

              // Ensure time is visible
              const timeEl = info.el.querySelector(".fc-event-time");
              if (timeEl) {
                timeEl.style.color = fg;
                timeEl.style.display = "block";
              }
            } catch (e) {
              console.debug("[StaffCalendar] eventDidMount styling error:", e);
            }
          }}
          nowIndicator={true}
          height="auto"
          contentHeight="auto"
          slotDuration="00:30:00"
          slotLabelInterval="00:30:00"
          slotLabelFormat={{
            hour: "numeric",
            minute: "2-digit",
            meridiem: "short",
          }}
          slotMinTime="06:00"
          slotMaxTime="22:00"
          allDaySlot={false}
          eventDisplay="block"
          eventOrder="title"
          eventTimeFormat={{
            hour: "numeric",
            minute: "2-digit",
            meridiem: "short",
          }}
          datesSet={(dateInfo) => {
            console.log(
              "[StaffCalendar] datesSet - View changed, showing",
              filteredEvents.length,
              "events",
            );
          }}
        />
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
