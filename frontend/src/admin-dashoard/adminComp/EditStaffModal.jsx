import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const EditStaffModal = ({
  staff,
  user = null,
  onClose,
  onSubmit,
  isLoading = false,
  services = [],
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    services: [],
    staffId: "",
    role: "Staff",
    password: "",
    isActive: true,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name || "",
        // prefer booking-service staff fields; fall back to user-service
        email: staff.email || (user && (user.email || user?.email)) || "",
        phone: staff.phone || (user && (user.phone || user?.phone)) || "",
        services: staff.services || [],
        staffId: staff.staffId || "",
        role: staff.role || "Staff",
        password: "",
        isActive: typeof staff.isActive === "boolean" ? staff.isActive : true,
      });
    }
  }, [staff, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const handleCheckbox = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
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

    // basic email validation if provided
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (formData.phone && formData.phone.length < 7) {
      setError("Please enter a valid phone number");
      return;
    }

    await onSubmit(formData);
  };

  if (!staff) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="card rounded-lg shadow-lg max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Edit Staff Member
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Staff ID: <span className="font-mono">{staff.staffId}</span>
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Full Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter staff name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                disabled={isLoading}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter staff email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                disabled={isLoading}
              />
            </div>

            <div>
              <label
                htmlFor="staffId"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Staff ID
              </label>
              <input
                type="text"
                id="staffId"
                name="staffId"
                value={formData.staffId || ""}
                onChange={handleChange}
                placeholder="e.g., STAFF001"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                disabled={isLoading}
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                disabled={isLoading}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password (leave blank to keep)
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter new password to change"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Assigned Services
              </label>
              {services.length === 0 ? (
                <p className="text-xs text-gray-500 italic">
                  No services available.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
                  {services.map((service) => (
                    <label
                      key={service.key}
                      className="flex items-center gap-2 cursor-pointer hover:bg-card-alt p-2 rounded transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.services.includes(service.key)}
                        onChange={() => handleServiceToggle(service.key)}
                        disabled={isLoading}
                        className="w-4 h-4 rounded cursor-pointer"
                        style={{ accentColor: THEME.SECONDARY }}
                      />
                      <span className="text-sm text-gray-700 flex-1">
                        {service.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        £{service.price}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {formData.services.length > 0 && (
                <p className="mt-2 text-xs text-gray-600">
                  {formData.services.length} service(s) assigned
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Role
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                disabled={isLoading}
              >
                <option value="Staff">Staff</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={!!formData.isActive}
                  onChange={handleCheckbox}
                  disabled={isLoading}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 text-white rounded-lg hover:shadow-md transition-all font-medium disabled:opacity-50 cursor-pointer"
                style={{
                  background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                }}
              >
                {isLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditStaffModal;
