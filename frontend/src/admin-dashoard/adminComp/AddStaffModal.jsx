import React, { useState } from "react";
import { THEME } from "../../config/theme";

const AddStaffModal = ({
  onClose,
  onSubmit,
  isLoading = false,
  services = [],
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    staffId: "",
    password: "",
    role: "Staff",
    services: [],
    isActive: true,
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const handleServiceToggle = (serviceKey) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(serviceKey)
        ? prev.services.filter((s) => s !== serviceKey)
        : [...prev.services, serviceKey],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setError("Password is required (min 6 characters)");
      return;
    }
    if (!formData.phone.trim()) {
      setError("Phone number is required");
      return;
    }
    if (!formData.staffId.trim()) {
      setError("Staff ID is required (e.g., STAFF001)");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (formData.phone.length < 10) {
      setError("Phone number must be at least 10 digits");
      return;
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(formData.staffId)) {
      setError(
        "Staff ID can only contain letters, numbers, hyphens, and underscores",
      );
      return;
    }

    await onSubmit(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content add-product-modal"
        style={{ maxWidth: "400px", width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Add Staff</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="modal-form space-y-4 transition-all"
        >
          {error && (
            <div
              className="mb-4 p-3 border rounded-lg text-sm"
              style={{
                backgroundColor: "#FEF2F2",
                borderColor: "#FECACA",
                color: "#DC2626",
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter staff name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter staff email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Staff ID *
            </label>
            <input
              type="text"
              name="staffId"
              value={formData.staffId}
              onChange={handleChange}
              placeholder="e.g., STAFF001"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Set a password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              disabled={isLoading}
            >
              <option value="Staff">Staff</option>
              <option value="Manager">Manager</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign Services (Optional)
            </label>

            {services.length === 0 ? (
              <p className="text-xs text-gray-500 italic">
                No services available.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                {services.map((service) => (
                  <label key={service.key} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.services.includes(service.key)}
                      onChange={() => handleServiceToggle(service.key)}
                      disabled={isLoading}
                    />
                    <span className="flex-1">{service.name}</span>
                    <span className="text-xs text-gray-500">
                      £{service.price}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              style={{
                backgroundColor: "#f8fafc",
                color: "#475569",
                border: "1px solid #e2e8f0",
                padding: "12px 24px",
                borderRadius: "8px",
                fontWeight: "600",
              }}
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: `linear-gradient(135deg, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                color: "white",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                fontWeight: "600",
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.7 : 1,
                boxShadow: "0 4px 15px rgba(0, 128, 0, 0.3)",
              }}
              disabled={isLoading}
            >
              {isLoading ? "Creating..." : "Add Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStaffModal;
