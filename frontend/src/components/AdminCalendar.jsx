import React, { useEffect, useState, useMemo, useRef } from "react";
import { Calendar, Views, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import "react-big-calendar/lib/css/react-big-calendar.css";
import BookingModal from "./BookingModal";
import MultipleBookingsModal from "./MultipleBookingsModal";
import { getStaffColor } from "../admin-dashoard/adminComp/staffColors";
import "./AdminCalendar.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

import enUS from "date-fns/locale/en-US";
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

function parseBookingToEventTimes(booking, serviceDurationMinutes = 60) {
  let dateStr = booking.date;
  if (!dateStr || typeof dateStr !== "string") {
    // console.warn("Booking missing valid date:", booking);
    dateStr = new Date().toISOString().split("T")[0];
  }
  if (dateStr.includes("T")) {
    dateStr = dateStr.split("T")[0];
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    // console.warn("Booking date not in YYYY-MM-DD format:", booking);
    dateStr = new Date().toISOString().split("T")[0];
  }
  const timeSlot = (booking.timeSlot || "").trim();
  let startTime = "09:00";
  let endTime = null;
  if (timeSlot) {
    const parts = timeSlot.split("-").map((p) => p.trim());
    if (/^\d{1,2}:\d{2}/.test(parts[0])) {
      startTime = parts[0];
    } else {
      // console.warn("Booking timeSlot start invalid:", booking);
    }
    if (parts[1] && /^\d{1,2}:\d{2}/.test(parts[1])) {
      endTime = parts[1];
    } else if (parts[1]) {
      // console.warn("Booking timeSlot end invalid:", booking);
    }
  } else {
    // console.warn("Booking missing timeSlot, defaulting to 09:00:", booking);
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
  if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
    // console.warn("Booking produced invalid start/end datetime:", booking);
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

const AdminCalendar = ({ className = "", initialView = "timeGridWeek" }) => {
  const [events, setEvents] = useState([]);
  const [bookingsRaw, setBookingsRaw] = useState([]);
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDateBookings, setSelectedDateBookings] = useState([]);
  const [showMultipleBookingsModal, setShowMultipleBookingsModal] =
    useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const calendarRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/bookings?limit=10000`);
        const data = await res.json();
        if (data.success && data.data && Array.isArray(data.data.bookings)) {
          setBookingsRaw(data.data.bookings);
        } else if (data.success && Array.isArray(data.data?.bookings)) {
          setBookingsRaw(data.data.bookings);
        } else if (Array.isArray(data.data)) {
          setBookingsRaw(data.data);
        }
      } catch (e) {
        console.error("Failed to load bookings for calendar", e);
      }
    };

    const loadServices = async () => {
      try {
        const res = await fetch(`${API_BASE}/services`);
        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          // console.warn(
          //   "Failed to load services for calendar:",
          //   res.status,
          //   txt,
          // );
          return;
        }
        let data;
        try {
          data = await res.json();
        } catch (err) {
          // console.warn("Services response for calendar not JSON", err);
          return;
        }
        if (data.success && data.data && Array.isArray(data.data.services)) {
          setServices(data.data.services);
        } else if (data.success && Array.isArray(data.data)) {
          setServices(data.data);
        }
      } catch (e) {
        console.error("Failed to load services for calendar", e);
      }
    };

    load();
    loadServices();
  }, []);

  // Update current time every minute for the indicator line
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Transform bookings into React Big Calendar events
    const evts = (bookingsRaw || []).map((b) => {
      const svc =
        (services || []).find(
          (s) =>
            s._id === b.serviceId ||
            s.id === b.serviceId ||
            s.key === b.serviceId,
        ) || {};
      const staffName =
        b.staffName ||
        b.staffId ||
        (b.staff && (b.staff.name || b.staff.staffId)) ||
        "Staff";
      const serviceName = svc.name || b.serviceName || "Service";
      const duration = svc.duration || 60;
      const { start, end } = parseBookingToEventTimes(b, duration);
      const uname =
        b.userName ||
        b.name ||
        (b.user && (b.user.name || b.userName)) ||
        "Guest";
      const staffColor = getStaffColor(staffName);
      return {
        id: b._id || b.id,
        title: `${uname} — ${serviceName}`,
        start: new Date(start),
        end: new Date(end),
        resource: { booking: b, staffName, serviceName, staffColor },
        allDay: false,
      };
    });
    setEvents(evts);
  }, [bookingsRaw, services]);

  const handleEventClick = ({ event }) => {
    const { booking, staffName, serviceName } = event.resource || {};
    const enrichedBooking = {
      ...booking,
      serviceName,
      staffName,
    };
    setSelected(enrichedBooking);
    setModalOpen(true);
  };

  const eventPropGetter = (event) => {
    const color = event.resource?.staffColor || "#888";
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
    const uname = event.title.split("—")[0];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        <span style={{ fontWeight: 600 }}>{uname}</span>
        <span style={{ fontSize: 11, opacity: 0.9 }}>{svc}</span>
        <span style={{ fontSize: 10, opacity: 0.7 }}>{staff}</span>
      </div>
    );
  };

  // Custom DateCellWrapper to show ALL events in month view
  const DateCellWrapper = ({ children, value, drilldownView, onDrillDown }) => {
    // Get all events for this day
    const dayEvents = events.filter((event) => {
      const eventDate = new Date(event.start);
      const cellDate = new Date(value);
      return eventDate.toDateString() === cellDate.toDateString();
    });

    const handleDateClick = () => {
      if (dayEvents.length > 1) {
        // Multiple bookings - show modal
        setSelectedDateBookings(dayEvents);
        setSelectedDate(value);
        setShowMultipleBookingsModal(true);
      } else if (dayEvents.length === 1) {
        // Single booking - show individual modal
        handleEventClick({ event: dayEvents[0] });
      }
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          gap: "2px",
          padding: "4px 2px",
          position: "relative",
        }}
        onClick={handleDateClick}
      >
        {children}
        {/* Render all events for this day */}
        {dayEvents.map((event) => {
          const color = event.resource?.staffColor || "#888";
          const svc = event.resource?.serviceName || "";
          const uname = event.title.split("—")[0];
          return (
            <div
              key={event.id}
              style={{
                backgroundColor: color,
                color: "#fff",
                borderRadius: "3px",
                padding: "2px 4px",
                fontSize: "11px",
                fontWeight: "600",
                whiteSpace: "normal",
                overflow: "hidden",
                textOverflow: "ellipsis",
                boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                cursor: "pointer",
                flex: 0,
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (dayEvents.length > 1) {
                  setSelectedDateBookings(dayEvents);
                  setSelectedDate(value);
                  setShowMultipleBookingsModal(true);
                } else {
                  handleEventClick({ event });
                }
              }}
              title={`${uname} - ${svc}`}
            >
              {uname}
            </div>
          );
        })}

        {/* Badge showing number of bookings if multiple */}
        {dayEvents.length > 1 && (
          <div
            style={{
              position: "absolute",
              top: "2px",
              right: "2px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: "20px",
              height: "20px",
              borderRadius: "50%",
              backgroundColor: "#f43f5e",
              color: "white",
              fontWeight: "bold",
              fontSize: "10px",
              zIndex: 10,
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
          >
            +{dayEvents.length - 1}
          </div>
        )}
      </div>
    );
  };

  // Custom SlotWrapper to show current time indicator line
  const SlotWrapper = ({ children, value }) => {
    const now = new Date();
    const slotStart = new Date(value);
    const slotEnd = new Date(value);
    slotEnd.setHours(slotEnd.getHours() + 1);

    // Only show the line if we're in a time view (not month view) and current time is within this slot
    const isCurrentSlot = now >= slotStart && now < slotEnd;
    const timePercentage = ((now - slotStart) / (slotEnd - slotStart)) * 100;

    return (
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {children}
        {isCurrentSlot && (
          <div
            style={{
              position: "absolute",
              top: `${timePercentage}%`,
              left: 0,
              right: 0,
              height: "2px",
              backgroundColor: "#ef4444",
              zIndex: 10,
              boxShadow: "0 0 3px rgba(239, 68, 68, 0.5)",
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div className={className}>
      <div
        className="admin-calendar card rounded-xl shadow-sm border border-gray-900 p-4"
        style={{ backgroundColor: "#ffffff", borderColor: "#e5e7eb" }}
      >
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 1000, minHeight: 700, width: "100%" }}
          views={{
            month: true,
            week: true,
            day: true,
            agenda: true,
          }}
          defaultView={Views.WEEK}
          components={{
            event: EventComponent,
            timeSlotWrapper: SlotWrapper,
            dateCellWrapper: DateCellWrapper,
          }}
          eventPropGetter={eventPropGetter}
          onSelectEvent={handleEventClick}
          popup
          toolbar
          selectable={false}
        />
      </div>
      <BookingModal
        open={modalOpen}
        booking={selected}
        onClose={() => setModalOpen(false)}
      />
      <MultipleBookingsModal
        open={showMultipleBookingsModal}
        bookings={selectedDateBookings}
        selectedDate={selectedDate}
        onClose={() => setShowMultipleBookingsModal(false)}
        onSelectBooking={(event) => {
          const { booking, staffName, serviceName } = event.resource || {};
          const enrichedBooking = {
            ...booking,
            serviceName,
            staffName,
          };
          setSelected(enrichedBooking);
          setModalOpen(true);
        }}
      />
    </div>
  );
};

export default AdminCalendar;
