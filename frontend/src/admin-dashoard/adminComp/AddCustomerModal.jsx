import React, { useState, useEffect } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const AddCustomerModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    staff: "",
    payment: "Cash",
    type: "Walkin",
  });
  const [loading, setLoading] = useState(false);
  const [staffList, setStaffList] = useState([]);
  const toast = useToast();

  useEffect(() => {
    const loadStaff = async () => {
      try {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const res = await fetch(`${USER_API_BASE}/users?role=Staff`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const d = await res.json();
        setStaffList(d.data?.users || []);
      } catch (e) {
        console.warn("Failed to load staff", e);
      }
    };
    loadStaff();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email)
      return toast.push("Name and email are required", "error");
    setLoading(true);
    try {
      // Create a new user (admin creating customer)
      const password = Math.random().toString(36).slice(-8) + "A1!"; // temporary password
      const formData = {
        name: form.name,
        email: form.email,
        phone: form.phone || "",
        password,
      };

      const res = await fetch(`${USER_API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.push(data.message || "Failed to create user", "error");
        setLoading(false);
        return;
      }
      const newUser = data.user || data.data || {};
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;

      // Optionally create booking if service provided
      if (form.service) {
        try {
          const bookingPayload = {
            userId: newUser._id || newUser.id || newUser.userId,
            serviceId: form.service,
            staffId: form.staff || null,
            date: new Date().toISOString().split("T")[0],
            timeSlot: "09:00-10:00",
            payment: form.payment,
            bookingType: form.type,
          };
          const bres = await fetch(`${API_BASE}/bookings`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(bookingPayload),
          });
          try {
            const bdata = await bres.json().catch(() => null);
            if (bres.ok && bdata && bdata.success) {
              try {
                window.dispatchEvent(new Event("bookingCreated"));
              } catch (e) {}
            }
          } catch (e) {}
        } catch (e) {
          console.warn("Failed to create initial booking", e);
        }
      }

      toast.push("Customer added successfully", "success");
      onCreated && onCreated(newUser);
    } catch (err) {
      console.error(err);
      toast.push("Failed to create user", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content add-product-modal"
        style={{ maxWidth: "400px", width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Add Customer</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div>
            <label className="block text-sm">Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Service (optional)</label>
            <input
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              placeholder="Service name"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Staff (optional)</label>
            <select
              value={form.staff}
              onChange={(e) => setForm({ ...form, staff: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select staff</option>
              {staffList.map((s) => (
                <option key={s._id || s.id} value={s.staffId || s._id || s.id}>
                  {s.name || s.email}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm">Payment (optional)</label>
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
              <label className="block text-sm">Booking Type (optional)</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option>Walkin</option>
                <option>Prebook</option>
                <option>Online</option>
              </select>
            </div>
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
              {loading ? "Adding..." : "Done"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCustomerModal;
