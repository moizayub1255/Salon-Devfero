import React, { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import "./staffCalendar.css";
import { getStaffColor } from "./staffColors";
import { THEME } from "../../config/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

function parseSlotToRange(dateStr, timeSlot, serviceDurationMinutes = 60) {
  try {
    const baseDate = new Date(dateStr);
    const parts = (timeSlot || "").split("-");
    const startStr = parts[0] ? parts[0].trim() : null;
    const endStr = parts[1] ? parts[1].trim() : null;

    if (!startStr)
      return {
        start: baseDate.toISOString(),
        end: new Date(
          baseDate.getTime() + serviceDurationMinutes * 60000,
        ).toISOString(),
      };

    const start = new Date(`${baseDate.toDateString()} ${startStr}`);

    if (endStr) {
      const end = new Date(`${baseDate.toDateString()} ${endStr}`);
      return { start: start.toISOString(), end: end.toISOString() };
    }

    const end = new Date(start.getTime() + serviceDurationMinutes * 60000);
    return { start: start.toISOString(), end: end.toISOString() };
  } catch (e) {
    const fallbackStart = new Date(dateStr).toISOString();
    const fallbackEnd = new Date(
      new Date(dateStr).getTime() + 60 * 60000,
    ).toISOString();
    return { start: fallbackStart, end: fallbackEnd };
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
    setSelectedBooking({
      title: info.event.title,
      name: booking.userName || booking.name || "Guest",
      email: booking.email || booking.userInfo?.email || "",
      phone: booking.phone || booking.userInfo?.phone || "",
      service:
        info.event.extendedProps.serviceName ||
        booking.serviceName ||
        "Service",
      staff: info.event.extendedProps.staffName || booking.staffName || "Staff",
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
            {(staffUsers || []).map((s) => {
              const name = s.name || s.staffId || String(s._id || "");
              const color = getStaffColor(name);
              const norm = normalizeKey(name);
              const isSelected = selectedStaff.has(norm);
              return (
                <div
                  key={name}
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
          selectable={true}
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

        {modalOpen && selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black opacity-40"
              onClick={() => setModalOpen(false)}
            />
            <div className="relative max-w-lg w-full card rounded-lg shadow-lg p-6 z-10 mx-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    Booking Details
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedBooking.name} • {selectedBooking.service}
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded hover:bg-gray-100 transition-colors"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Date
                    </div>
                    <div className="font-medium text-gray-800 mt-1">
                      {selectedBooking.date || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Time
                    </div>
                    <div className="font-medium text-gray-800 mt-1">
                      {selectedBooking.time || "—"}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-3">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Customer Name
                    </div>
                    <div className="font-medium text-gray-800 mt-1">
                      {selectedBooking.name || "—"}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-3">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Service
                    </div>
                    <div className="font-medium text-gray-800 mt-1">
                      {selectedBooking.service || "—"}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-3">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Staff Member
                    </div>
                    <div className="font-medium text-gray-800 mt-1">
                      {selectedBooking.staff || "—"}
                    </div>
                  </div>
                </div>

                {(selectedBooking.email || selectedBooking.phone) && (
                  <div className="border-t border-gray-200 pt-3">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Contact Info
                    </div>
                    {selectedBooking.email && (
                      <div className="text-gray-700">
                        {selectedBooking.email}
                      </div>
                    )}
                    {selectedBooking.phone && (
                      <div className="text-gray-700">
                        {selectedBooking.phone}
                      </div>
                    )}
                  </div>
                )}

                {selectedBooking.notes && (
                  <div className="border-t border-gray-200 pt-3">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Notes
                    </div>
                    <div className="text-gray-700 p-2 bg-amber-50 border-l-2 border-amber-300 rounded">
                      {selectedBooking.notes}
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-3">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Status
                  </div>
                  <div className="mt-1">
                    <span
                      className="inline-block px-3 py-1 text-xs font-medium rounded-full text-white"
                      style={{
                        backgroundColor: "rgba(212, 51, 101, 0.15)",
                        color: THEME.SECONDARY,
                      }}
                    >
                      {selectedBooking.status || "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
