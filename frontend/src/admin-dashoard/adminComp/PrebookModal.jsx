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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 bg-black/40">
      <div className="card rounded-lg p-6 w-full max-w-lg shadow-2xl max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="mb-6 text-center">
          <h3 className="text-2xl font-bold text-black">Pre Booking</h3>
        </div>

        {/* Booking Summary Table */}
        <div className="mb-6 border rounded-lg overflow-hidden">
          <div className="bg-gray-50 p-4 border-b">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Date</div>
                <div className="font-medium">{formatDate(date)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Total</div>
                <div className="font-medium" style={{ color: THEME.SECONDARY }}>
                  ${rows.reduce((s, rr) => s + (Number(rr.price) || 0), 0)}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4">
            <table className="w-full">
              <tbody>
                {rows.map((row, idx) => (
                  <React.Fragment key={idx}>
                    {row.serviceId && row.timeSlot && (
                      <>
                        <tr className="border-b">
                          <td className="py-3">
                            <div className="text-sm text-gray-500">Service</div>
                            <div className="font-medium">
                              {row.serviceName || row.serviceId} $
                              {row.price || 0}
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <div className="text-sm text-gray-500">Time</div>
                            <div className="font-medium">
                              {formatTimeSlot(row.timeSlot)}
                            </div>
                          </td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-3">
                            <div className="text-sm text-gray-500">Staff</div>
                            <div className="font-medium">
                              {row.staffId
                                ? staffList.find(
                                    (s) =>
                                      (s._id || s.id || s.staffId) ===
                                      row.staffId,
                                  )?.name || "Selected staff"
                                : "Any available staff"}
                            </div>
                          </td>
                          <td className="py-3"></td>
                        </tr>
                      </>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Conflict Messages - Updated to match image */}
        {conflicts && conflicts.length > 0 && (
          <div className="mb-6">
            {conflicts.map((c, i) => {
              const svc =
                servicesList.find(
                  (s) => (s.key || s._id || s.name) === c.serviceId,
                ) || {};
              const svcName = svc.name || svc.title || c.serviceId;
              return (
                <div
                  key={i}
                  className="text-center text-sm text-gray-600 p-3 bg-gray-50 rounded-lg mb-2"
                >
                  {svcName} is not available on the selected date.
                </div>
              );
            })}
            {suggestion && (
              <div className="text-center text-sm text-gray-600 p-3 bg-gray-50 rounded-lg">
                Soonest Date available for both selected services together{" "}
                {formatDate(suggestion)}.
              </div>
            )}
          </div>
        )}

        {/* Input Fields */}
        <div className="flex-1 overflow-y-auto pr-2">
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-3 border rounded-lg bg-card-alt text-sm"
              />
            </div>

            {rows.map((r, idx) => (
              <div
                key={idx}
                className="space-y-4 p-4 border rounded-lg bg-gray-50"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service
                  </label>
                  <select
                    value={r.serviceId}
                    onChange={(e) => onServiceSelected(idx, e.target.value)}
                    className="w-full p-3 border rounded-lg bg-card-alt text-sm"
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time
                  </label>
                  <div className="relative">
                    <select
                      value={r.timeSlot}
                      onChange={(e) => onTimeSelected(idx, e.target.value)}
                      className="w-full p-3 border rounded-lg bg-card-alt text-sm appearance-none"
                    >
                      <option value="">Select time</option>
                      {(r.availableSlots || []).map((ts) => (
                        <option key={ts} value={ts}>
                          {formatTimeSlot(ts)}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-3">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M12 7v5l3 3"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="9"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Staff
                  </label>
                  <select
                    value={r.staffId}
                    onChange={(e) =>
                      updateRow(idx, { staffId: e.target.value })
                    }
                    className="w-full p-3 border rounded-lg bg-card-alt text-sm"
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
                    className="w-full p-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 text-sm"
                  >
                    Remove Service
                  </button>
                )}

                {r.conflict && (
                  <div className="text-sm text-red-600 p-3 bg-red-50 rounded-lg">
                    ⚠️ {r.serviceName || r.serviceId} is not available at this
                    time.
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="sticky bottom-0 card pt-4 border-t">
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={addRow}
              className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
            >
              Add More
            </button>

            <div className="flex justify-between items-center">
              <div className="font-semibold text-lg">
                Total ${rows.reduce((s, rr) => s + (Number(rr.price) || 0), 0)}
              </div>
              <button
                type="button"
                onClick={handleDone}
                disabled={loading}
                className="px-8 py-3 text-white rounded-lg font-medium"
                style={{ backgroundColor: THEME.SECONDARY }}
                onMouseOver={(e) =>
                  (e.target.style.backgroundColor = "#622c9d")
                }
                onMouseOut={(e) =>
                  (e.target.style.backgroundColor = THEME.SECONDARY)
                }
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

