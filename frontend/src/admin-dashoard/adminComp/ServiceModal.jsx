import React, { useState, useEffect } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const ServiceModal = ({
  mode = "add",
  user,
  booking = null,
  onClose,
  onSaved,
}) => {
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({
    serviceId: booking?.serviceId || "",
    staffId: booking?.staffId || "",
    payment:
      booking?.payment ||
      (booking?.bookingType === "Prebook" ? "Not Paid" : "Cash"),
    bookingType: booking?.bookingType || "Walkin",
    timeSlot: booking?.timeSlot || "09:00-10:00",
    date: booking?.date
      ? new Date(booking.date).toISOString().slice(0, 10)
      : "",
  });
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      let bookingServiceStaff = [];
      try {
        const sres = await fetch(`${API_BASE}/services`);
        if (sres.ok) {
          const d = await sres.json();
          const svc = (d.data && d.data.services) || [];
          setServices(svc);
          // capture booking-service staff if present (do not set yet)
          if (d.data && Array.isArray(d.data.staff) && d.data.staff.length) {
            bookingServiceStaff = d.data.staff;
          }
        }
      } catch (e) {
        console.warn("Failed to load services", e);
      }
      try {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const r = await fetch(`${USER_API_BASE}/users?role=Staff`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (r.ok) {
          const d = await r.json();
          const userServiceStaff = d.data?.users || [];
          // Prefer booking-service staff (they include `services` arrays). If none, fall back to user-service staff.
          if (bookingServiceStaff && bookingServiceStaff.length) {
            setStaff(bookingServiceStaff);
          } else {
            setStaff(userServiceStaff);
          }
        }
      } catch (e) {
        console.warn("Failed to load staff", e);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode !== "edit" && (!form.serviceId || !form.date))
      return toast.push(
        "Service and date are required. Staff is optional.",
        "error",
      );
    setLoading(true);
    try {
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;
      if (mode === "edit" && booking) {
        // Check if this is a prebook item (format: {prebookingId}_itm_{itemIndex})
        const isPrebookItem = booking._id && booking._id.includes("_itm_");

        if (isPrebookItem) {
          // Handle prebook item update
          const parts = booking._id.split("_itm_");
          const prebookingId = parts[0];
          const itemIndex = parseInt(parts[1], 10);

          // Build payload with only changed fields
          const payload = {};

          // serviceId (compare by string)
          const existingServiceId = booking.serviceId || booking.service || "";
          if (
            form.serviceId &&
            String(form.serviceId) !== String(existingServiceId)
          ) {
            payload.serviceId = form.serviceId;
          }

          // staffId
          const existingStaffId = booking.staffId || booking.staff || "";
          if ((form.staffId || "") !== (existingStaffId || "")) {
            payload.staffId = form.staffId || null;
          }

          // timeSlot
          const existingTimeSlot = booking.timeSlot || "";
          if (
            form.timeSlot &&
            String(form.timeSlot) !== String(existingTimeSlot)
          ) {
            payload.timeSlot = form.timeSlot;
          }

          // payment
          if (form.payment && form.payment !== booking.payment) {
            payload.payment = form.payment;
          }

          const res = await fetch(
            `${API_BASE}/prebookings/${prebookingId}/items/${itemIndex}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify(payload),
            },
          );
          const data = await res.json();
          if (!res.ok || !data.success) {
            toast.push(
              data.message || "Failed to update prebook item",
              "error",
            );
            setLoading(false);
            return;
          }
          toast.push("Prebook item updated successfully", "success");
          onSaved && onSaved();
        } else {
          // Handle regular booking update
          // Build payload with only changed fields so admin can update payment without triggering availability checks
          const payload = {};
          // serviceId (compare by string)
          const existingServiceId = booking.serviceId || booking.service || "";
          if (
            form.serviceId &&
            String(form.serviceId) !== String(existingServiceId)
          ) {
            payload.serviceId = form.serviceId;
          }
          // staffId
          const existingStaffId = booking.staffId || booking.staff || "";
          if ((form.staffId || "") !== (existingStaffId || "")) {
            payload.staffId = form.staffId || null;
          }
          // date (compare YYYY-MM-DD)
          const existingDate = booking.date
            ? new Date(booking.date).toISOString().slice(0, 10)
            : "";
          if (form.date && String(form.date) !== String(existingDate)) {
            payload.date = form.date;
            // include default timeSlot when changing date
            payload.timeSlot = "09:00-10:00";
          }
          // payment
          if (form.payment && form.payment !== booking.payment) {
            payload.payment = form.payment;
          }
          // bookingType
          if (form.bookingType && form.bookingType !== booking.bookingType) {
            payload.bookingType = form.bookingType;
          }

          const res = await fetch(
            `${API_BASE}/bookings/${booking._id || booking.id}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify(payload),
            },
          );
          const data = await res.json();
          if (!res.ok || !data.success) {
            toast.push(data.message || "Failed to update booking", "error");
            setLoading(false);
            return;
          }
          toast.push("Booking updated successfully", "success");
          onSaved && onSaved();
        }
      } else {
        const res = await fetch(`${API_BASE}/bookings`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            userId: user._id || user.id,
            serviceId: form.serviceId,
            staffId: form.staffId || null,
            date: form.date,
            timeSlot: "09:00-10:00",
            payment: form.payment,
            bookingType: form.bookingType,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.push(data.message || "Failed to create booking", "error");
          setLoading(false);
          return;
        }
        toast.push("Booking created successfully", "success");
        try {
          window.dispatchEvent(new Event("bookingCreated"));
        } catch (e) {}
        onSaved && onSaved();
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to save booking", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!booking) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;
      const res = await fetch(
        `${API_BASE}/admin/bookings/${booking._id || booking.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.push(data.message || "Failed to delete booking", "error");
        setLoading(false);
        return;
      }
      toast.push("Booking deleted successfully", "success");
      setShowDeleteConfirm(false);
      onSaved && onSaved();
    } catch (err) {
      console.error(err);
      toast.push("Failed to delete booking", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content add-product-modal"
        style={{ maxWidth: "500px", width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>
            {mode === "edit"
              ? "Edit Service"
              : mode === "prebook"
                ? "Pre Book Service"
                : "Add Service"}
          </h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form space-y-3">
          <div>
            <label className="block text-sm">Service *</label>
            <select
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select service</option>
              {services.map((s) => (
                <option
                  key={s._id || s.key || s.name}
                  value={s.key || s._id || s.name}
                >
                  {s.name || s.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm">Staff (optional)</label>
            <select
              value={form.staffId}
              onChange={(e) => setForm({ ...form, staffId: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select staff</option>
              {(() => {
                // filter staff by selected service. Support two shapes:
                // - booking-service staff entries: have `services` array containing service keys
                // - user-service staff entries: do not have `services`; match via Service.staffIds and user.staffId
                const selectedService = services.find(
                  (sv) =>
                    sv.key === form.serviceId ||
                    sv._id === form.serviceId ||
                    sv.id === form.serviceId ||
                    sv.name === form.serviceId,
                );

                return staff
                  .filter((s) => {
                    if (!form.serviceId) return true;

                    // If staff has a services array (booking-service shape), match against it
                    if (Array.isArray(s.services) && s.services.length) {
                      return s.services
                        .map(String)
                        .includes(String(form.serviceId));
                    }

                    // If service document lists staffIds (Service.staffIds) and staff has staffId (user-service shape), match those
                    if (
                      selectedService &&
                      Array.isArray(selectedService.staffIds) &&
                      selectedService.staffIds.length
                    ) {
                      return selectedService.staffIds
                        .map(String)
                        .includes(String(s.staffId || s._id || s.id));
                    }

                    // No mapping info — be permissive (or you can choose to hide)
                    return false;
                  })
                  .map((s) => (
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
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm">Payment *</label>
              <select
                value={form.payment}
                onChange={(e) => setForm({ ...form, payment: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Not Paid">Not Paid</option>
              </select>
            </div>
            <div>
              <label className="block text-sm">Booking Type *</label>
              <select
                value={form.bookingType}
                onChange={(e) =>
                  setForm({ ...form, bookingType: e.target.value })
                }
                className="w-full border p-2 rounded"
              >
                <option value="Walkin">Walkin</option>
                <option value="Prebook">Prebook</option>
                <option value="Online">Online</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm">Date *</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Time Slot</label>
            <input
              type="text"
              placeholder="e.g., 09:00-10:00"
              value={form.timeSlot}
              onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ backgroundColor: THEME.SECONDARY }}
            >
              Save
            </button>
            {mode === "edit" && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="btn-secondary"
                style={{
                  backgroundColor: "#ef4444",
                  color: "white",
                  border: "none",
                }}
                disabled={loading}
              >
                Delete
              </button>
            )}
          </div>
        </form>
      </div>

      {showDeleteConfirm && (
        <div
          className="modal-overlay"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="modal-content add-product-modal"
            style={{ maxWidth: "400px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Delete Booking</h3>
              <button
                className="modal-close"
                onClick={() => setShowDeleteConfirm(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="modal-form">
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this booking? This action cannot
                be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleDelete}
                disabled={loading}
                style={{
                  backgroundColor: "#ef4444",
                  color: "white",
                  border: "none",
                }}
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceModal;
