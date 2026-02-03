import React, { useState, useEffect } from "react";
import PayNowLaterModal from "../../components/PayNowLaterModal";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const CreateBookingModal = ({
  open,
  onClose,
  services = [],
  staffUsers = [],
  onBookingCreated,
  users = [],
  onPayment,
}) => {
  const [showPayModal, setShowPayModal] = useState(false);
  const [pendingPayment, setPendingPayment] = useState(null);
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [isGuest, setIsGuest] = useState(true);
  const [formData, setFormData] = useState({
    staffId: "",
    serviceId: "",
    date: "",
    timeSlot: "",
    userId: "",
    name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [selectedService, setSelectedService] = useState(null);

  // Generate time slots based on service duration
  const generateTimeSlots = async (serviceId, dateStr) => {
    if (!serviceId || !dateStr) {
      setAvailableTimeSlots([]);
      return;
    }

    try {
      // Get service details to find duration
      const service = services.find(
        (s) => s._id === serviceId || s.id === serviceId || s.key === serviceId,
      );

      if (!service) {
        setAvailableTimeSlots([]);
        return;
      }

      const duration = service.duration || 30;

      // Fetch availability for this date
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;

      const res = await fetch(
        `${API_BASE}/availability?date=${dateStr}&duration=${duration}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );

      if (!res.ok) {
        // Generate default slots if API fails
        generateDefaultSlots(duration);
        return;
      }

      const data = await res.json();
      const slots = data.data?.availableSlots || [];
      setAvailableTimeSlots(
        slots.length > 0 ? slots : generateDefaultSlots(duration),
      );
    } catch (error) {
      console.error("Failed to fetch availability:", error);
      const service = services.find(
        (s) => s._id === serviceId || s.id === serviceId || s.key === serviceId,
      );
      const duration = service?.duration || 30;
      generateDefaultSlots(duration);
    }
  };

  const generateDefaultSlots = (duration = 30) => {
    const slots = [];
    const pad = (n) => String(n).padStart(2, "0");
    const start = 9 * 60; // 09:00
    const end = 18 * 60; // 18:00

    for (let t = start; t + duration <= end; t += duration) {
      const sh = Math.floor(t / 60);
      const sm = t % 60;
      const eh = Math.floor((t + duration) / 60);
      const em = (t + duration) % 60;
      const sStr = `${pad(sh)}:${pad(sm)}`;
      const eStr = `${pad(eh)}:${pad(em)}`;
      slots.push(`${sStr}-${eStr}`);
    }

    setAvailableTimeSlots(slots);
    return slots;
  };

  // Update available slots when service or date changes
  useEffect(() => {
    if (formData.serviceId && formData.date) {
      generateTimeSlots(formData.serviceId, formData.date);
    }
  }, [formData.serviceId, formData.date, services]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "serviceId") {
      const service = services.find(
        (s) => s._id === value || s.id === value || s.key === value,
      );
      setSelectedService(service || null);
    }
  };

  const handleUserSelection = (e) => {
    const userId = e.target.value;
    const user = users.find((u) => u._id === userId || u.id === userId);
    if (user) {
      setFormData((prev) => ({
        ...prev,
        userId,
        name:
          user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        email: user.email || "",
        phone: user.phone || user.mobile || "",
      }));
    }
  };

  const validateForm = () => {
    if (!formData.staffId) {
      toast.push("Please select a staff member", "error");
      return false;
    }
    if (!formData.serviceId) {
      toast.push("Please select a service", "error");
      return false;
    }
    if (!formData.date) {
      toast.push("Please select a date", "error");
      return false;
    }
    if (!formData.timeSlot) {
      toast.push("Please select a time slot", "error");
      return false;
    }

    if (isGuest) {
      if (!formData.name || !formData.name.trim()) {
        toast.push("Please enter customer name", "error");
        return false;
      }
      if (!formData.phone || !formData.phone.trim()) {
        toast.push("Please enter customer phone", "error");
        return false;
      }
    } else {
      if (!formData.userId) {
        toast.push("Please select a user", "error");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;
      const payload = {
        staffId: formData.staffId,
        serviceId: formData.serviceId,
        date: formData.date,
        timeSlot: formData.timeSlot,
        notes: formData.notes || "",
        guest: isGuest,
      };
      if (isGuest) {
        payload.name = formData.name;
        payload.email = formData.email;
        payload.phone = formData.phone;
      } else {
        payload.userId = formData.userId;
      }
      const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.push("Booking created successfully", "success");
        onBookingCreated && onBookingCreated(data.data);
        // Instead of closing, show payment modal
        setPendingPayment({
          type: "booking",
          user: isGuest
            ? formData.name
            : users.find((u) => u._id === formData.userId)?.name ||
              formData.name,
          amount: data.data.price || data.data.amount || 0,
          date: data.data.date,
          bookingId: data.data._id,
          details: data.data,
        });
        setShowPayModal(true);
        setFormData({
          staffId: "",
          serviceId: "",
          date: "",
          timeSlot: "",
          userId: "",
          name: "",
          email: "",
          phone: "",
          notes: "",
        });
      } else {
        toast.push(data.message || "Failed to create booking", "error");
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      toast.push("Error creating booking: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (!open && !showPayModal) return null;

  return (
    <>
      <div
        className="modal-overlay"
        style={{ display: open ? undefined : "none" }}
        onClick={onClose}
      >
        <div
          className="modal-content add-product-modal"
          style={{ maxWidth: "600px", width: "100%" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="modal-header">
            <h2>Create New Booking</h2>
            <button
              className="modal-close"
              onClick={onClose}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          {/* Modal Body */}
          <form onSubmit={handleSubmit} className="modal-form">
            {/* Customer Type Selection */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <label className="text-sm font-semibold text-gray-700 mb-3 block">
                Customer Type
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={isGuest}
                    onChange={() => setIsGuest(true)}
                    className="w-4 h-4 rounded cursor-pointer"
                    style={{ accentColor: THEME.SECONDARY }}
                  />
                  <span className="text-sm text-gray-700">Guest</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={!isGuest}
                    onChange={() => setIsGuest(false)}
                    className="w-4 h-4 rounded cursor-pointer"
                    style={{ accentColor: THEME.SECONDARY }}
                  />
                  <span className="text-sm text-gray-700">Registered User</span>
                </label>
              </div>
            </div>

            {/* Customer Details */}
            {isGuest ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Customer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter customer name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="customer@example.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select User <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.userId}
                  onChange={handleUserSelection}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">-- Select a registered user --</option>
                  {users.map((user) => (
                    <option
                      key={user._id || user.id}
                      value={user._id || user.id}
                    >
                      {user.name ||
                        `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
                        user.email}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Booking Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Staff Member <span className="text-red-500">*</span>
                </label>
                <select
                  name="staffId"
                  value={formData.staffId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">-- Select staff member --</option>
                  {staffUsers.map((staff) => (
                    <option
                      key={staff._id || staff.id}
                      value={staff._id || staff.id}
                    >
                      {staff.name ||
                        `${staff.firstName || ""} ${
                          staff.lastName || ""
                        }`.trim() ||
                        staff.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Service <span className="text-red-500">*</span>
                </label>
                <select
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">-- Select service --</option>
                  {services.map((service) => (
                    <option
                      key={service._id || service.key || service.id}
                      value={service._id || service.key || service.id}
                    >
                      {service.name || service.key} ({service.duration || 30}
                      min)
                    </option>
                  ))}
                </select>
                {selectedService && (
                  <div className="text-xs text-gray-600 mt-1">
                    Price: ${selectedService.price || "N/A"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Time Slot <span className="text-red-500">*</span>
                </label>
                <select
                  name="timeSlot"
                  value={formData.timeSlot}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  disabled={!formData.serviceId || !formData.date}
                >
                  <option value="">-- Select time slot --</option>
                  {availableTimeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Add any special notes or instructions..."
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Form Actions */}
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Creating..." : "Create Booking"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <PayNowLaterModal
        open={showPayModal}
        onClose={() => {
          setShowPayModal(false);
          setPendingPayment(null);
          onClose && onClose();
        }}
        onPayNow={() => {
          setShowPayModal(false);
          if (onPayment && pendingPayment)
            onPayment({
              ...pendingPayment,
              status: "paid",
              paidAt: new Date().toISOString(),
            });
          setPendingPayment(null);
          onClose && onClose();
        }}
        onPayLater={() => {
          setShowPayModal(false);
          if (onPayment && pendingPayment)
            onPayment({ ...pendingPayment, status: "pending" });
          setPendingPayment(null);
          onClose && onClose();
        }}
      />
    </>
  );
};

export default CreateBookingModal;
