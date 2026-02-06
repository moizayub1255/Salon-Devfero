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

function parseSlotToRange(dateStr, timeSlot, serviceDurationMinutes = 60) {
  try {
    const baseDate = new Date(dateStr);
    const parts = (timeSlot || "").split("-");
    const startStr = parts[0] ? parts[0].trim() : null;
    const endStr = parts[1] ? parts[1].trim() : null;

    if (!startStr) {
      // If the booking has no explicit time slot, place it at the start
      // of business hours (09:00) so it is visible in timeGrid views.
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

export default function StaffCalendar({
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
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [miniCalendarDate, setMiniCalendarDate] = useState(() => new Date());
  const [hoverInfo, setHoverInfo] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedBookingRaw, setSelectedBookingRaw] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [todayDate, setTodayDate] = useState(() => {
    // Logic: compute today's date in 'DD Month, YYYY' format (e.g., '12 May, 2024')
    const today = new Date();
    return today.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  });
  // normalize identifiers for tolerant matching (e.g. STAFF_001 vs STAFF001)
  const normalizeKey = (v) =>
    (v || "")
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  // map of staffId/_id -> name for bookings that reference staff by id
  const staffMap = useMemo(() => {
    const m = {};
    (staffUsers || []).forEach((s) => {
      const id = s.staffId || s._id || s.id;
      const name = s.name || id || "";
      if (id) m[id] = name;
      if (name && !m[name]) m[name] = name;
    });
    // also merge usersById entries (from user service)
    Object.keys(usersById || {}).forEach((k) => {
      const u = usersById[k];
      if (!u) return;
      const id = u.id || k;
      const name = u.name || u.fullName || u.displayName || id;
      if (id) m[id] = name;
      if (name && !m[name]) m[name] = name;
    });
    return m;
  }, [staffUsers, usersById]);

  // Deduplicate staff list by a stable identifier (prefer staffId/_id/id/name)
  const uniqueStaffList = useMemo(() => {
    const m = new Map();
    (staffUsers || []).forEach((s) => {
      const id = s.staffId || s._id || s.id || s.name || JSON.stringify(s);
      const key = String(id);
      if (!m.has(key)) m.set(key, s);
    });
    return Array.from(m.values());
  }, [staffUsers]);

  useEffect(() => {
    console.log("[StaffCalendar] staffUsers:", staffUsers);
    // Preserve existing selections when users select staff, but do NOT
    // auto-select all staff by default. If user already had selections,
    // normalize and keep them; otherwise remain empty.
    setSelectedStaff((prev) => {
      const next = new Set(prev || []);
      // If there are already selections, ensure they stay normalized
      if (next.size > 0) {
        const additions = [];
        (staffUsers || []).forEach((st) => {
          const display = st.name || st.staffId || String(st._id || "");
          if (!display) return;
          additions.push(normalizeKey(display));
          if (st.staffId) additions.push(normalizeKey(st.staffId));
          if (st._id) additions.push(normalizeKey(String(st._id)));
        });
        additions.forEach((k) => next.add(k));
      }
      return next;
    });
  }, [staffUsers]);

  useEffect(() => {
    if (initialEventsProp) {
      setEvents(initialEventsProp);
      return;
    }

    // If rawBookings prop provided, map them immediately (no network)
    if (rawBookings && Array.isArray(rawBookings)) {
      const normalized = (rawBookings || []).map((b) => {
        const id = b.id || b._id || String(Math.random());
        let start = b.start || b.startAt || b.startDate || null;
        let end = b.end || b.endAt || b.endDate || null;
        if (!start && b.date) {
          const svc =
            (services || []).find(
              (s) =>
                s._id === b.serviceId ||
                s.id === b.serviceId ||
                s.key === b.serviceId,
            ) || {};
          const duration = svc.duration || 60;
          const range = parseSlotToRange(b.date, b.timeSlot, duration);
          start = range.start;
          end = range.end;
        }
        const staffIdentifier =
          b.staffName || b.staff || b.staffId || b.staffIdName || "";
        const staffName = staffMap[staffIdentifier] || staffIdentifier || "";
        const color = getStaffColor(staffName);
        const textColor = "#ffffff";
        return {
          id,
          title: b.title || b.serviceName || b.type || "Booking",
          start,
          end,
          backgroundColor: color,
          borderColor: color,
          textColor,
          extendedProps: {
            staffName,
            staffId: staffIdentifier,
            staffKey: normalizeKey(staffIdentifier),
            type: b.type || b.serviceName || "",
            location: b.location || b.station || "",
            raw: b,
          },
        };
      });
      // debug: inspect normalized events for rawBookings path
      // eslint-disable-next-line no-console
      console.debug(
        "[StaffCalendar] setEvents (rawBookings)",
        normalized.map((e) => ({
          id: e.id,
          title: e.title,
          start: e.start,
          end: e.end,
          allDay: e.allDay,
        })),
      );
      setEvents(normalized);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/bookings`);
        if (!res.ok) throw new Error("Failed to fetch bookings");
        const data = await res.json();
        const bookings = data?.data?.bookings || data?.bookings || [];
        if (!mounted) return;
        const normalized = bookings.map((b) => {
          const id = b.id || b._id || String(Math.random());
          let start = b.start || b.startAt || b.startDate || null;
          let end = b.end || b.endAt || b.endDate || null;
          if (!start && b.date) {
            const svc =
              (services || []).find(
                (s) =>
                  s._id === b.serviceId ||
                  s.id === b.serviceId ||
                  s.key === b.serviceId,
              ) || {};
            const duration = svc.duration || 60;
            const range = parseSlotToRange(b.date, b.timeSlot, duration);
            start = range.start;
            end = range.end;
          }
          const staffIdentifier =
            b.staffName || b.staff || b.staffId || b.staffIdName || "";
          const staffName = staffMap[staffIdentifier] || staffIdentifier || "";
          const color = getStaffColor(staffName);
          return {
            id,
            title: b.title || b.serviceName || b.type || "Booking",
            start,
            end,
            backgroundColor: color,
            borderColor: color,
            textColor: "#ffffff",
            allDay: false,
            display: "block",
            extendedProps: {
              staffName,
              staffId: staffIdentifier,
              staffKey: normalizeKey(staffIdentifier),
              type: b.type || b.serviceName || "",
              location: b.location || b.station || "",
              raw: b,
            },
          };
        });
        // debug: inspect normalized events loaded from API
        // eslint-disable-next-line no-console
        console.debug(
          "[StaffCalendar] setEvents (api)",
          normalized.map((e) => ({
            id: e.id,
            title: e.title,
            start: e.start,
            end: e.end,
            allDay: e.allDay,
          })),
        );
        setEvents(normalized);
      } catch (err) {
        console.warn("StaffCalendar: could not load bookings:", err);
        setEvents([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [initialEventsProp, rawBookings, services, staffMap]);

  const staffNameForEvent = (ev) =>
    ev.extendedProps?.staffName || ev.extendedProps?.staff || "";

  const filteredEvents = useMemo(() => {
    console.log(
      "[StaffCalendar] buildingFiltered events. selectedStaff size:",
      selectedStaff.size,
      "selectedStaff:",
      Array.from(selectedStaff),
    );
    console.log("[StaffCalendar] total events:", events.length);
    if (!selectedStaff || selectedStaff.size === 0) {
      console.log("[StaffCalendar] no staff selected, returning all events");
      return events;
    }
    const filtered = events.filter((e) => {
      const sn = staffNameForEvent(e) || "";
      const raw = e.extendedProps?.raw || {};
      const staffIdInRaw =
        raw.staffId || raw.staff || raw.staffIdName || raw.staffName || "";
      const snKey = normalizeKey(sn);
      const idKey = normalizeKey(staffIdInRaw);
      const hasByName = sn && selectedStaff.has(snKey);
      const hasById = staffIdInRaw && selectedStaff.has(idKey);
      // also allow matching when staffName is actually an id-like value
      const has = hasByName || hasById;
      if (!has)
        console.log(
          "[StaffCalendar] event",
          e.id,
          "staff:",
          sn || staffIdInRaw,
          "NOT in selectedStaff",
        );
      return has;
    });
    console.log("[StaffCalendar] filtered count:", filtered.length);
    return filtered;
  }, [events, selectedStaff]);

  function handleMiniDateClick(arg) {
    const cal = calendarRef.current?.getApi();
    if (cal) cal.gotoDate(arg.date);
    // Update the displayed date
    const newDate = new Date(arg.date);
    setTodayDate(
      newDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
  }

  function toggleStaff(name) {
    const key = normalizeKey(name);
    setSelectedStaff((prev) => {
      const next = new Set(prev || []);
      // find matching staff user and toggle all its normalized identifiers
      const matching = (staffUsers || []).find((st) => {
        const display = st.name || st.staffId || String(st._id || "");
        const keys = [display, st.staffId, st._id]
          .filter(Boolean)
          .map((k) => normalizeKey(String(k)));
        return keys.includes(key);
      });
      if (matching) {
        const rawKeys = [matching.name, matching.staffId, matching._id]
          .filter(Boolean)
          .map((k) => String(k));
        const normKeys = rawKeys.map((k) => normalizeKey(k));
        const anyPresent = rawKeys.concat(normKeys).some((k) => next.has(k));
        if (anyPresent) rawKeys.concat(normKeys).forEach((k) => next.delete(k));
        else rawKeys.concat(normKeys).forEach((k) => next.add(k));
        return next;
      }
      // also toggle raw form for direct matches
      if (next.has(key) || next.has(name)) {
        next.delete(key);
        next.delete(name);
      } else {
        next.add(key);
        next.add(name);
      }
      return next;
    });
  }

  // Logic: clear all staff selections when Unselect All is clicked
  function handleUnselectAll() {
    setSelectedStaff(new Set());
  }

  function eventContent(arg) {
    const staff = arg.event.extendedProps.staffName || "";
    const color = arg.event.backgroundColor || getStaffColor(staff);
    const textColor = arg.event.textColor || "#ffffff";
    const subColor = "rgba(230,220,255,0.95)";
    return (
      <div
        className="fc-event-custom"
        style={{
          backgroundColor: color,
          borderColor: color,
          color: textColor,
          "--staff-color": color,
        }}
      >
        <div className="fc-event-title" style={{ color: textColor }}>
          {arg.event.title}
        </div>
        <div className="fc-event-sub" style={{ color: subColor }}>
          {staff}
        </div>
      </div>
    );
  }

  function onEventMouseEnter(info) {
    const ev = info.event;
    const rect = info.el.getBoundingClientRect();

    // Calculate popover dimensions (estimated)
    const popoverWidth = 260;
    const popoverHeight = 180;

    // Get viewport dimensions
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Smart positioning - try right first, then left
    let x = rect.right + 8;
    if (x + popoverWidth > viewportWidth - 10) {
      x = rect.left - popoverWidth - 8;
    }
    if (x < 10) {
      x = 10;
    }

    // Smart vertical positioning - try top, then adjust down if needed
    let y = rect.top;
    if (y + popoverHeight > viewportHeight - 10) {
      y = Math.max(10, viewportHeight - popoverHeight - 10);
    }

    setHoverInfo({
      title: ev.title,
      staff: ev.extendedProps.staffName,
      type: ev.extendedProps.type,
      location: ev.extendedProps.location,
      start: ev.start,
      end: ev.end,
      x: x,
      y: y,
    });
  }

  function onEventMouseLeave() {
    setHoverInfo(null);
  }

  function onEventClick(info) {
    const booking =
      info.event.extendedProps.booking || info.event.extendedProps.raw || {};
    // enrich booking with resolved names for the modal
    const enrichedBooking = {
      ...booking,
      userName: booking.userName || booking.name || "Guest",
      serviceName:
        info.event.extendedProps.serviceName ||
        booking.serviceName ||
        "Service",
      staffName:
        info.event.extendedProps.staffName || booking.staffName || "Staff",
    };
    setSelectedBookingRaw(enrichedBooking);
    setSelectedBooking({
      title: info.event.title,
      name: enrichedBooking.userName,
      email: booking.email || booking.userInfo?.email || "",
      phone: booking.phone || booking.userInfo?.phone || "",
      service: enrichedBooking.serviceName,
      staff: enrichedBooking.staffName,
      date: booking.date ? new Date(booking.date).toLocaleDateString() : "",
      time: booking.timeSlot || "",
      notes: booking.notes || "",
      status: booking.status || "Pending",
    });
    setModalOpen(true);
  }

  return (
    <div className="staff-calendar-grid">
      <aside className="staff-calendar-sidebar">
        <div className="sidebar-section">
          <div className="mini-calendar-header">
            <button
              onClick={() => miniRef.current.getApi().prev()}
              className="mini-nav-btn"
              title="Previous month"
            >
              ◀
            </button>
            <div className="mini-calendar-month-title">{todayDate}</div>
            <button
              onClick={() => miniRef.current.getApi().next()}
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
              datesSet={(dateInfo) =>
                setMiniCalendarDate(dateInfo.view.currentStart)
              }
              headerToolbar={{ left: "", center: "", right: "" }}
              dayHeaderFormat={{ weekday: "narrow" }}
              ref={miniRef}
            />
          </div>
        </div>

        <div className="sidebar-section">
          <div className="staff-section-header">
            <h3 className="sidebar-title">Staff</h3>
            <button
              onClick={handleUnselectAll}
              className="unselect-all-btn"
              title="Unselect all staff"
            >
              Unselect All
            </button>
          </div>
          <div className="staff-list">
            {(uniqueStaffList || []).map((s) => {
              const idKey =
                s.staffId || s._id || s.id || s.name || String(Math.random());
              const name = s.name || s.staffId || String(s._id || "");
              const color = getStaffColor(name);
              const norm = normalizeKey(name);
              const isSelected = selectedStaff.has(norm);
              return (
                <div
                  key={idKey}
                  className={`staff-item-bar ${isSelected ? "selected" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => toggleStaff(name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleStaff(name);
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    className="staff-checkbox"
                    checked={isSelected}
                    onChange={() => toggleStaff(name)}
                  />
                  <span className="staff-name-text">{name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      <main className="staff-calendar-main">
        <div className="calendar-toolbar">
          <div className="view-buttons">
            <button
              onClick={() =>
                calendarRef.current.getApi().changeView("dayGridMonth")
              }
            >
              Month
            </button>
            <button
              onClick={() =>
                calendarRef.current.getApi().changeView("timeGridWeek")
              }
            >
              Week
            </button>
            <button
              onClick={() =>
                calendarRef.current.getApi().changeView("timeGridDay")
              }
            >
              Day
            </button>
            <button
              onClick={() =>
                calendarRef.current.getApi().changeView("listWeek")
              }
            >
              List
            </button>
          </div>
          <div className="goto-controls">
            <button onClick={() => calendarRef.current.getApi().today()}>
              Today
            </button>
            <button onClick={() => calendarRef.current.getApi().prev()}>
              ◀
            </button>
            <button onClick={() => calendarRef.current.getApi().next()}>
              ▶
            </button>
          </div>
        </div>

        <FullCalendar
          ref={calendarRef}
          plugins={[
            dayGridPlugin,
            timeGridPlugin,
            interactionPlugin,
            listPlugin,
          ]}
          initialView="timeGridDay"
          headerToolbar={false}
          events={filteredEvents}
          eventContent={eventContent}
          eventMouseEnter={onEventMouseEnter}
          eventMouseLeave={onEventMouseLeave}
          eventClick={onEventClick}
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
          selectable={true}
          eventDidMount={(info) => {
            try {
              // Log events for debugging to help trace missing items in week/day views
              // eslint-disable-next-line no-console
              console.debug("[StaffCalendar] eventDidMount", {
                id: info.event.id,
                title: info.event.title,
                start: info.event.start,
                end: info.event.end,
                allDay: info.event.allDay,
                extendedProps: info.event.extendedProps,
              });

              const bg =
                info.event.backgroundColor ||
                info.el.style.backgroundColor ||
                "#6b7280";
              const fg = info.event.textColor || "#ffffff";
              // apply to wrapper
              info.el.style.backgroundColor = bg;
              info.el.style.borderColor = info.event.borderColor || bg;
              info.el.style.color = fg;

              // apply to common inner elements FullCalendar uses
              const innerCustom = info.el.querySelector(".fc-event-custom");
              if (innerCustom) {
                innerCustom.style.backgroundColor = bg;
                innerCustom.style.borderColor = info.event.borderColor || bg;
                innerCustom.style.color = fg;
              }
              const mainEl = info.el.querySelector(".fc-event-main");
              if (mainEl) {
                mainEl.style.backgroundColor = bg;
                mainEl.style.borderColor = info.event.borderColor || bg;
                mainEl.style.color = fg;
              }
            } catch (e) {
              // ignore styling errors
            }
          }}
          nowIndicator={true}
          height="auto"
          slotDuration="00:30:00"
          slotLabelInterval="00:30:00"
          slotLabelFormat={{
            hour: "numeric",
            minute: "2-digit",
            meridiem: "short",
          }}
          slotMinTime="09:00"
          slotMaxTime="17:00"
          allDaySlot={false}
          eventDisplay="block"
        />
        {/* ensure colored backgrounds render correctly in timeGrid views */}

        {hoverInfo && (
          <div
            className="event-popover"
            style={{ left: hoverInfo.x, top: hoverInfo.y }}
          >
            <div className="pop-title">{hoverInfo.title}</div>
            <div className="pop-line">
              <strong>Staff:</strong> {hoverInfo.staff || "—"}
            </div>
            <div className="pop-line">
              <strong>Type:</strong> {hoverInfo.type || "—"}
            </div>
            <div className="pop-line">
              <strong>Location:</strong> {hoverInfo.location || "—"}
            </div>
            <div className="pop-line">
              <strong>From:</strong>{" "}
              {hoverInfo.start
                ? new Date(hoverInfo.start).toLocaleString()
                : "—"}
            </div>
            <div className="pop-line">
              <strong>To:</strong>{" "}
              {hoverInfo.end ? new Date(hoverInfo.end).toLocaleString() : "—"}
            </div>
          </div>
        )}

        <BookingModal
          open={modalOpen}
          booking={selectedBookingRaw || selectedBooking}
          onClose={() => setModalOpen(false)}
        />
      </main>
    </div>
  );
}
