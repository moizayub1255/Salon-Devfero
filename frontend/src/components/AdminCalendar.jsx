import React, { useEffect, useState, useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import listPlugin from "@fullcalendar/list";
import BookingModal from "./BookingModal";
import { getStaffColor } from "../admin-dashoard/adminComp/staffColors";
import "./AdminCalendar.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

function parseSlotToRange(dateStr, timeSlot, serviceDurationMinutes = 60) {
  try {
    const baseDate = new Date(dateStr);
    const parts = (timeSlot || "").split("-");
    const startStr = parts[0] ? parts[0].trim() : null;
    const endStr = parts[1] ? parts[1].trim() : null;

    if (!startStr) {
      // If no explicit time is provided, place the event at 09:00 so it
      // appears in timeGrid/day/week views rather than at midnight.
      const start = new Date(baseDate);
      start.setHours(9, 0, 0, 0);
      const end = new Date(start.getTime() + serviceDurationMinutes * 60000);
      return { start: start.toISOString(), end: end.toISOString() };
    }

    const start = new Date(`${baseDate.toDateString()} ${startStr}`);

    if (endStr) {
      const end = new Date(`${baseDate.toDateString()} ${endStr}`);
      return { start: start.toISOString(), end: end.toISOString() };
    }

    // No explicit end — add service duration
    const end = new Date(start.getTime() + serviceDurationMinutes * 60000);
    return { start: start.toISOString(), end: end.toISOString() };
  } catch (e) {
    // If parsing fails, fall back to placing the booking at 09:00 local time
    const base = new Date(dateStr);
    const fallbackStartDate = new Date(base);
    fallbackStartDate.setHours(9, 0, 0, 0);
    const fallbackEndDate = new Date(fallbackStartDate.getTime() + 60 * 60000);
    return {
      start: fallbackStartDate.toISOString(),
      end: fallbackEndDate.toISOString(),
    };
  }
}

const AdminCalendar = ({ className = "", initialView = "timeGridWeek" }) => {
  const [events, setEvents] = useState([]);
  const [bookingsRaw, setBookingsRaw] = useState([]);
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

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
          console.warn(
            "Failed to load services for calendar:",
            res.status,
            txt,
          );
          return;
        }
        let data;
        try {
          data = await res.json();
        } catch (err) {
          console.warn("Services response for calendar not JSON", err);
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

  useEffect(() => {
    // Transform bookings into FullCalendar events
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
      const { start, end } = parseSlotToRange(b.date, b.timeSlot, duration);

      const titleParts = [];
      const uname =
        b.userName ||
        b.name ||
        (b.user && (b.user.name || b.userName)) ||
        "Guest";
      titleParts.push(uname);
      titleParts.push(serviceName);

      const staffColor = getStaffColor(staffName);

      // determine readable text color (use white for dark staff colors)
      const textColor = "#ffffff";

      return {
        id: b._id || b.id,
        title: titleParts.join(" — "),
        start,
        end,
        backgroundColor: staffColor,
        borderColor: staffColor,
        textColor,
        allDay: false,
        display: "block",
        extendedProps: { booking: b, staffName, serviceName },
      };
    });

    setEvents(evts);
  }, [bookingsRaw, services]);

  const handleEventClick = (clickInfo) => {
    const booking = clickInfo.event.extendedProps.booking || null;
    const serviceName = clickInfo.event.extendedProps.serviceName || "Service";
    const staffName = clickInfo.event.extendedProps.staffName || "Staff";
    // enrich booking with resolved names for the modal
    const enrichedBooking = {
      ...booking,
      serviceName,
      staffName,
    };
    setSelected(enrichedBooking);
    setModalOpen(true);
  };

  const eventContent = (arg) => {
    const b = arg.event.extendedProps.booking || {};
    const svc = arg.event.extendedProps.serviceName || "";
    const staff = arg.event.extendedProps.staffName || "";
    const color = arg.event.textColor || "#fff";
    const subColor = "rgba(230, 220, 255, 0.9)";
    return (
      <div className="fc-event-custom" style={{ color }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {arg.event.title}
        </div>
        <div
          style={{
            fontSize: 11,
            color: subColor,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {svc} • {staff}
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      <div
        className="admin-calendar card rounded-xl shadow-sm border border-gray-900 p-4"
        style={{ backgroundColor: "#ffffff", borderColor: "#e5e7eb" }}
      >
        <FullCalendar
          plugins={[
            timeGridPlugin,
            interactionPlugin,
            dayGridPlugin,
            listPlugin,
          ]}
          initialView={initialView}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "timeGridWeek,timeGridDay,listWeek",
          }}
          height={"auto"}
          slotMinTime={"06:00:00"}
          slotMaxTime={"22:00:00"}
          expandRows={true}
          nowIndicator={true}
          selectable={true}
          events={events}
          eventClick={handleEventClick}
          eventContent={eventContent}
          eventDidMount={(info) => {
            try {
              const bg =
                info.event.backgroundColor || info.el.style.backgroundColor;
              const fg =
                info.event.textColor || info.el.style.color || "#ffffff";
              info.el.style.backgroundColor = bg;
              info.el.style.borderColor = info.event.borderColor || bg;
              const titleEl = info.el.querySelector(".fc-event-title");
              if (titleEl) titleEl.style.color = fg;
              info.el.style.color = fg;
            } catch (e) {
              // ignore
            }
          }}
        />
      </div>

      <BookingModal
        open={modalOpen}
        booking={selected}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default AdminCalendar;
