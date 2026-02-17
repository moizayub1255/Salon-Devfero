import React, { useState, useEffect } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const PrebookModal = ({
  user,
  servicesList = [],
  staffList = [],
  onClose,
  onSaved,
}) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState([
    {
      serviceId: "",
      timeSlot: "",
      staffId: "",
      price: 0,
      duration: 30,
      serviceName: "",
      availableSlots: [],
      conflict: false,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [conflicts, setConflicts] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const toast = useToast();

  const DEFAULT_START = 9; // 09:00
  const DEFAULT_END = 18; // 18:00

  const TIME_SLOTS_FOR = (durationMinutes) => {
    const slots = [];
    const pad = (n) => String(n).padStart(2, "0");
    const toMinutes = (h, m) => h * 60 + m;
    const start = toMinutes(DEFAULT_START, 0);
    const end = toMinutes(DEFAULT_END, 0);
    for (let t = start; t + durationMinutes <= end; t += durationMinutes) {
      const sh = Math.floor(t / 60);
      const sm = t % 60;
      const eh = Math.floor((t + durationMinutes) / 60);
      const em = (t + durationMinutes) % 60;
      const sStr = `${pad(sh)}:${pad(sm)}`;
      const eStr = `${pad(eh)}:${pad(em)}`;
      slots.push(`${sStr}-${eStr}`);
    }
    return slots;
  };

  // cache service details to avoid repeated network calls
  const serviceCacheRef = React.useRef({});
  const [bookingsOnDate, setBookingsOnDate] = useState([]);

  const addRow = () =>
    setRows((r) => [
      ...r,
      {
        serviceId: "",
        timeSlot: "",
        staffId: "",
        price: 0,
        duration: 30,
        serviceName: "",
        availableSlots: [],
        conflict: false,
      },
    ]);
  const updateRow = (idx, val) =>
    setRows((r) => r.map((row, i) => (i === idx ? { ...row, ...val } : row)));
  const removeRow = (idx) => setRows((r) => r.filter((_, i) => i !== idx));

  // fetch bookings for the selected date to check availability
  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const res = await fetch(
          `${API_BASE}/bookings?dateFrom=${date}&dateTo=${date}&limit=1000`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} },
        );
        if (!res.ok) {
          setBookingsOnDate([]);
          return;
        }
        const d = await res.json();
        const b = (d && d.data && d.data.bookings) || [];
        setBookingsOnDate(b);
      } catch (e) {
        console.warn("Failed to load bookings for date", e);
        setBookingsOnDate([]);
      }
    };
    if (date) load();
  }, [date]);

  const handleDone = async () => {
    if (!user) return toast.push("No user selected", "error");
    if (!date) return toast.push("Please select a date", "error");
    const missing = rows.find((r) => !r.serviceId || !r.timeSlot);
    if (missing)
      return toast.push("Please select service and time for all rows", "error");

    setLoading(true);
    setConflicts([]);
    setSuggestion(null);
    try {
      const itemsPayload = rows.map((r) => ({
        serviceId: r.serviceId,
        timeSlot: r.timeSlot,
        staffId: r.staffId || null,
        price: r.price || 0,
      }));
      const totalPrice = itemsPayload.reduce(
        (s, it) => s + (Number(it.price) || 0),
        0,
      );
      const payload = {
        userId: user._id || user.id,
        date,
        items: itemsPayload,
        totalPrice,
      };

      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;
      const res = await fetch(`${API_BASE}/prebookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const d = await res.json();
        toast.push("Prebooking created", "success");
        onSaved && onSaved(d.data);
        onClose && onClose();
        return;
      }

      // handle conflicts
      const err = await res.json().catch(() => ({}));
      const conflictList = err.conflicts || [];
      setConflicts(conflictList);
      if (err.suggestion)
        setSuggestion(new Date(err.suggestion).toISOString().slice(0, 10));
    } catch (e) {
      console.error(e);
      toast.push("Failed to create prebooking", "error");
    } finally {
      setLoading(false);
    }
  };

  // When a service is selected for a row, fetch its details and set price/duration, compute available slots and staff
  const onServiceSelected = async (idx, serviceIdentifier) => {
    if (!serviceIdentifier) {
      updateRow(idx, {
        serviceId: "",
        price: 0,
        duration: 30,
        serviceName: "",
        availableSlots: [],
        staffId: "",
      });
      return;
    }

    try {
      // fetch catalog and cache
      if (!serviceCacheRef.current._all) {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const res = await fetch(`${API_BASE}/services`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const dd = res.ok ? await res.json() : null;
        const all = (dd && dd.data && dd.data.services) || [];
        serviceCacheRef.current._all = all;
        for (const s of all) {
          serviceCacheRef.current[s._id] = s;
          serviceCacheRef.current[s.key] = s;
          serviceCacheRef.current[s.name] = s;
        }
      }

      const svc = serviceCacheRef.current[serviceIdentifier] || null;
      const duration = (svc && svc.duration) || 30;
      const price = (svc && svc.price) || 0;
      const serviceName = (svc && svc.name) || serviceIdentifier;

      // generate time slots for this duration and then filter out slots already booked
      const allSlots = TIME_SLOTS_FOR(duration);
      const taken = new Set(
        (bookingsOnDate || []).map((b) => String(b.timeSlot)),
      );
      const available = allSlots.filter((s) => !taken.has(s));

      // Filter staff: only those present in svc.staffIds (if provided)
      let filteredStaff = staffList || [];
      if (svc && Array.isArray(svc.staffIds) && svc.staffIds.length) {
        filteredStaff = (staffList || []).filter((st) =>
          svc.staffIds
            .map(String)
            .includes(String(st.staffId || st._id || st.id)),
        );
      }

      updateRow(idx, {
        serviceId: serviceIdentifier,
        price,
        duration,
        serviceName,
        availableSlots: available,
        staffId: "",
      });
    } catch (e) {
      console.error(e);
      updateRow(idx, {
        serviceId: serviceIdentifier,
        price: 0,
        duration: 30,
        serviceName: serviceIdentifier,
        availableSlots: [],
      });
    }
  };

  // When a slot is selected, check if it's taken and mark conflict on that row
  const onTimeSelected = (idx, slot) => {
    const taken = new Set(
      (bookingsOnDate || []).map((b) => String(b.timeSlot)),
    );
    const conflict = taken.has(slot);
    updateRow(idx, { timeSlot: slot, conflict });
  };

  // Helper function to format time from slot (e.g., "01:30-02:00" -> "01:30 PM")
  const formatTimeSlot = (slot) => {
    if (!slot) return "";
    const [startTime] = slot.split("-");
    const [hours, minutes] = startTime.split(":").map(Number);
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, "0")}${ampm}`;
  };

  // Helper function to format date (e.g., "2025-11-20" -> "20-11-2025")
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const day = d.getDate().toString().padStart(2, "0");
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content add-product-modal"
        style={{
          maxWidth: "500px",
          width: "100%",
          maxHeight: "85vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Pre Booking</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            paddingRight: "8px",
          }}
        >
          {/* Booking Summary Table */}
          <div style={{ padding: "16px", borderBottom: "1px solid #e5e7eb" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div>
                <div style={{ fontSize: "12px", color: "#9ca3af" }}>Date</div>
                <div style={{ fontWeight: 500 }}>{formatDate(date)}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "#9ca3af" }}>Total</div>
                <div style={{ fontWeight: 500, color: THEME.SECONDARY }}>
                  ${rows.reduce((s, rr) => s + (Number(rr.price) || 0), 0)}
                </div>
              </div>
            </div>
          </div>

          {/* Booking Items Table */}
          <div style={{ padding: "16px", borderBottom: "1px solid #e5e7eb" }}>
            <table style={{ width: "100%" }}>
              <tbody>
                {rows.map((row, idx) => (
                  <React.Fragment key={idx}>
                    {row.serviceId && row.timeSlot && (
                      <>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td
                            style={{
                              paddingTop: "12px",
                              paddingBottom: "12px",
                            }}
                          >
                            <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                              Service
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {row.serviceName || row.serviceId} $
                              {row.price || 0}
                            </div>
                          </td>
                          <td
                            style={{
                              paddingTop: "12px",
                              paddingBottom: "12px",
                              textAlign: "right",
                            }}
                          >
                            <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                              Time
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {formatTimeSlot(row.timeSlot)}
                            </div>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td
                            style={{
                              paddingTop: "12px",
                              paddingBottom: "12px",
                            }}
                          >
                            <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                              Staff
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {row.staffId
                                ? staffList.find(
                                    (s) =>
                                      (s._id || s.id || s.staffId) ===
                                      row.staffId,
                                  )?.name || "Selected staff"
                                : "Any available staff"}
                            </div>
                          </td>
                          <td
                            style={{
                              paddingTop: "12px",
                              paddingBottom: "12px",
                            }}
                          ></td>
                        </tr>
                      </>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Conflict Messages */}
          {conflicts && conflicts.length > 0 && (
            <div style={{ padding: "0 16px 16px 16px" }}>
              {conflicts.map((c, i) => {
                const svc =
                  servicesList.find(
                    (s) => (s.key || s._id || s.name) === c.serviceId,
                  ) || {};
                const svcName = svc.name || svc.title || c.serviceId;
                return (
                  <div
                    key={i}
                    style={{
                      fontSize: "12px",
                      color: "#4b5563",
                      padding: "12px",
                      backgroundColor: "#f3f4f6",
                      borderRadius: "6px",
                      marginBottom: "8px",
                    }}
                  >
                    {svcName} is not available on the selected date.
                  </div>
                );
              })}
              {suggestion && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#4b5563",
                    padding: "12px",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "6px",
                  }}
                >
                  Soonest Date available for both selected services together{" "}
                  {formatDate(suggestion)}.
                </div>
              )}
            </div>
          )}

          {/* Input Fields */}
          <div style={{ padding: "0 16px 16px 16px" }}>
            <div style={{ marginBottom: "16px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: 500,
                  marginBottom: "8px",
                }}
              >
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                }}
              />
            </div>

            {rows.map((r, idx) => (
              <div
                key={idx}
                style={{
                  marginBottom: "16px",
                  padding: "16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  backgroundColor: "#f9fafb",
                }}
              >
                <div style={{ marginBottom: "12px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: 500,
                      marginBottom: "6px",
                    }}
                  >
                    Service
                  </label>
                  <select
                    value={r.serviceId}
                    onChange={(e) => onServiceSelected(idx, e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontFamily: "inherit",
                    }}
                  >
                    <option value="">Select service</option>
                    {servicesList.map((s) => (
                      <option
                        key={s._id || s.key || s.name}
                        value={s.key || s._id || s.name}
                      >
                        {s.name || s.title} {s.price ? ` $${s.price}` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: 500,
                      marginBottom: "6px",
                    }}
                  >
                    Time
                  </label>
                  <select
                    value={r.timeSlot}
                    onChange={(e) => onTimeSelected(idx, e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontFamily: "inherit",
                    }}
                  >
                    <option value="">Select time</option>
                    {(r.availableSlots || []).map((ts) => (
                      <option key={ts} value={ts}>
                        {formatTimeSlot(ts)}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: 500,
                      marginBottom: "6px",
                    }}
                  >
                    Staff
                  </label>
                  <select
                    value={r.staffId}
                    onChange={(e) =>
                      updateRow(idx, { staffId: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontFamily: "inherit",
                    }}
                  >
                    <option value="">Any staff</option>
                    {(() => {
                      const svc = servicesList.find(
                        (s) => (s.key || s._id || s.name) === r.serviceId,
                      );
                      let list = staffList || [];
                      if (
                        svc &&
                        Array.isArray(svc.staffIds) &&
                        svc.staffIds.length
                      ) {
                        list = (staffList || []).filter((st) =>
                          svc.staffIds
                            .map(String)
                            .includes(String(st.staffId || st._id || st.id)),
                        );
                      }
                      return list.map((s) => (
                        <option
                          key={s._id || s.id || s.staffId}
                          value={s.staffId || s._id || s.id}
                        >
                          {s.name || s.email}
                        </option>
                      ));
                    })()}
                  </select>
                </div>

                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    style={{
                      width: "100%",
                      padding: "8px",
                      color: "#dc2626",
                      border: "1px solid #fca5a5",
                      borderRadius: "6px",
                      backgroundColor: "#fff5f5",
                      fontSize: "14px",
                      cursor: "pointer",
                    }}
                  >
                    Remove Service
                  </button>
                )}

                {r.conflict && (
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#dc2626",
                      padding: "12px",
                      backgroundColor: "#fee2e2",
                      borderRadius: "6px",
                      marginTop: "8px",
                    }}
                  >
                    ⚠️ {r.serviceName || r.serviceId} is not available at this
                    time.
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer with Buttons */}
        <div
          className="modal-footer"
          style={{ borderTop: "1px solid #e5e7eb" }}
        >
          <div style={{ width: "100%" }}>
            <button
              type="button"
              onClick={addRow}
              style={{
                width: "100%",
                padding: "12px",
                backgroundColor: "#f3f4f6",
                color: "#374151",
                borderRadius: "6px",
                border: "none",
                fontWeight: 500,
                fontSize: "14px",
                cursor: "pointer",
                marginBottom: "12px",
              }}
            >
              Add More
            </button>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: "16px" }}>
                Total ${rows.reduce((s, rr) => s + (Number(rr.price) || 0), 0)}
              </div>
              <button
                type="button"
                onClick={handleDone}
                disabled={loading}
                className="btn-primary"
                style={{
                  backgroundColor: THEME.SECONDARY,
                  color: "white",
                  border: "none",
                  padding: "10px 24px",
                }}
              >
                {loading ? "Saving..." : "Done"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrebookModal;
