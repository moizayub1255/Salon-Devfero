import React, { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import "./staffCalendar.css";
import { getStaffColor } from "./staffColors";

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
          baseDate.getTime() + serviceDurationMinutes * 60000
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
      new Date(dateStr).getTime() + 60 * 60000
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
  // normalize identifiers for tolerant matching (e.g. STAFF_001 vs STAFF001)
  const normalizeKey = (v) =>
    (v || "")
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  const [hoverInfo, setHoverInfo] = useState(null);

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
    // if nothing selected yet, default to selecting all staff (normalized)
    setSelectedStaff((prev) => {
      const next = new Set(prev || []);
      if (next.size === 0) {
        (staffUsers || []).forEach((st) => {
          const display = st.name || st.staffId || String(st._id || "");
          if (display) next.add(normalizeKey(display));
          if (st.staffId) next.add(normalizeKey(st.staffId));
          if (st._id) next.add(normalizeKey(String(st._id)));
        });
      } else {
        // ensure any new staff entries are added in normalized form
        (staffUsers || []).forEach((st) => {
          const display = st.name || st.staffId || String(st._id || "");
          if (!display) return;
          next.add(normalizeKey(display));
          if (st.staffId) next.add(normalizeKey(st.staffId));
          if (st._id) next.add(normalizeKey(String(st._id)));
        });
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
                s.key === b.serviceId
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
                  s.key === b.serviceId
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
      Array.from(selectedStaff)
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
          "NOT in selectedStaff"
        );
      return has;
    });
    console.log("[StaffCalendar] filtered count:", filtered.length);
    return filtered;
  }, [events, selectedStaff]);

  function handleMiniDateClick(arg) {
    const cal = calendarRef.current?.getApi();
    if (cal) cal.gotoDate(arg.date);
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

  function eventContent(arg) {
    const staff = arg.event.extendedProps.staffName || "";
    const color = getStaffColor(staff);
    return (
      <div
        className="fc-event-custom"
        style={{ borderLeft: `4px solid ${color}`, "--staff-color": color }}
      >
        <div className="fc-event-title">{arg.event.title}</div>
        <div className="fc-event-sub">{staff}</div>
      </div>
    );
  }

  function onEventMouseEnter(info) {
    const ev = info.event;
    const rect = info.el.getBoundingClientRect();
    setHoverInfo({
      title: ev.title,
      staff: ev.extendedProps.staffName,
      type: ev.extendedProps.type,
      location: ev.extendedProps.location,
      start: ev.start,
      end: ev.end,
      x: rect.right + 8,
      y: rect.top,
    });
  }

  function onEventMouseLeave() {
    setHoverInfo(null);
  }

  return (
    <div className="staff-calendar-grid">
      <aside className="staff-calendar-sidebar">
        <div className="sidebar-section">
          <h3 className="sidebar-title">Staff</h3>
          <div className="staff-list">
            {(staffUsers || []).map((s) => {
              const name = s.name || s.staffId || String(s._id || "");
              const color = getStaffColor(name);
              const norm = normalizeKey(name);
              return (
                <label key={name} className="staff-item">
                  <input
                    type="checkbox"
                    checked={selectedStaff.has(norm)}
                    onChange={() => toggleStaff(name)}
                  />
                  <span className="staff-dot" style={{ background: color }} />
                  <span className="staff-name">{name}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="sidebar-section">
          <h3 className="sidebar-title">Mini Calendar</h3>
          <div className="mini-calendar">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              height={300}
              dateClick={handleMiniDateClick}
              headerToolbar={{ left: "", center: "", right: "" }}
              ref={miniRef}
            />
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
          initialView="timeGridWeek"
          headerToolbar={false}
          events={filteredEvents}
          eventContent={eventContent}
          eventMouseEnter={onEventMouseEnter}
          eventMouseLeave={onEventMouseLeave}
          selectable={true}
          nowIndicator={true}
          height="auto"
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
      </main>
    </div>
  );
}
