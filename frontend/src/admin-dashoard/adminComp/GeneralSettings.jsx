import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const GeneralSettings = ({ settings, onSave, saving }) => {
  const [formData, setFormData] = useState({
    salonName: "",
    salonPhone: "",
    salonEmail: "",
    salonWhatsapp: "",
    salonAddress: "",
    timezone: "UTC",
    currency: "USD",
    salonLogo: null,
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (settings) {
      setFormData({
        salonName: settings.salonName || "",
        salonPhone: settings.salonPhone || "",
        salonEmail: settings.salonEmail || "",
        salonWhatsapp: settings.salonWhatsapp || "",
        salonAddress: settings.salonAddress || "",
        timezone: settings.timezone || "UTC",
        currency: settings.currency || "USD",
        salonLogo: settings.salonLogo || null,
      });
      if (settings.salonLogo) {
        setLogoPreview(settings.salonLogo);
      }
    }
  }, [settings]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const USER_API_BASE =
    import.meta.env.VITE_USER_API || "http://localhost:4002/api";

  const uploadToCloudinary = async (file) => {
    // If frontend Cloudinary config exists, use direct client upload
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    if (cloudName) {
      const cloudinaryFormData = new FormData();
      cloudinaryFormData.append("file", file);
      cloudinaryFormData.append("upload_preset", "devfero_salon");
      cloudinaryFormData.append("folder", "devfero-salon/logos");

      try {
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: "POST",
            body: cloudinaryFormData,
          },
        );

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const data = await response.json();
        return data.secure_url;
      } catch (error) {
        console.error("Cloudinary upload error:", error);
        throw error;
      }
    }

    // Fallback: upload via backend (server-side Cloudinary)
    try {
      const fd = new FormData();
      fd.append("file", file);

      const token = (() => {
        try {
          const u = JSON.parse(localStorage.getItem("user") || "null");
          return u?.token || null;
        } catch {
          return null;
        }
      })();

      const res = await fetch(`${USER_API_BASE}/settings/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Server upload failed");
      }
      return json.url || json.data?.url || json.data?.path || null;
    } catch (err) {
      console.error("Server upload error:", err);
      throw err;
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          logo: "File size must be less than 5MB",
        }));
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);

      setLogoFile(file);
      setErrors((prev) => ({
        ...prev,
        logo: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const newErrors = {};
    if (!formData.salonName.trim()) {
      newErrors.salonName = "Salon name is required";
    }
    if (!formData.salonPhone.trim()) {
      newErrors.salonPhone = "Phone number is required";
    }
    if (!formData.salonEmail.trim()) {
      newErrors.salonEmail = "Email is required";
    }
    if (!formData.salonEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.salonEmail = "Please enter a valid email";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    let logoUrl = formData.salonLogo;

    // Upload logo if a new file is selected
    if (logoFile) {
      setUploading(true);
      try {
        logoUrl = await uploadToCloudinary(logoFile);
        setLogoFile(null);
      } catch (error) {
        setErrors((prev) => ({
          ...prev,
          logo: "Failed to upload logo. Please try again.",
        }));
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    const success = await onSave({
      salonName: formData.salonName,
      salonPhone: formData.salonPhone,
      salonEmail: formData.salonEmail,
      salonWhatsapp: formData.salonWhatsapp,
      salonAddress: formData.salonAddress,
      timezone: formData.timezone,
      currency: formData.currency,
      salonLogo: logoUrl,
    });

    if (success) {
      // Update localStorage with new salon info
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) {
        user.salonName = formData.salonName;
        localStorage.setItem("user", JSON.stringify(user));
      }
    }
  };

  const timezones = [
    "UTC",
    "EST",
    "CST",
    "MST",
    "PST",
    "GMT",
    "IST",
    "JST",
    "AEST",
    "NZST",
  ];

  const currencies = ["USD", "EUR", "GBP", "INR", "AUD", "CAD", "JPY", "CNY"];

  return (
    <form onSubmit={handleSubmit} className="settings-form space-y-8">
      {/* Salon Name */}
      <div className="settings-section bg-white rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Salon Information
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Salon Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="salonName"
              value={formData.salonName}
              onChange={handleInputChange}
              placeholder="Enter salon name"
              className={`w-full px-4 py-2 bg-white border rounded-lg focus:outline-none text-gray-900 focus:ring-2 ${
                errors.businessName ? "border-red-500" : "border-gray-300"
              }`}
              style={{ boxShadow: "inset 0 0 0 0px transparent" }}
              onFocus={(e) =>
                (e.target.style.boxShadow = `inset 0 0 0 2px ${THEME.SECONDARY}`)
              }
              onBlur={(e) =>
                (e.target.style.boxShadow = "inset 0 0 0 0px transparent")
              }
            />
            {errors.salonName && (
              <p className="text-red-500 text-xs mt-1">{errors.salonName}</p>
            )}
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Salon Logo
            </label>
            <div className="flex gap-4">
              {logoPreview && (
                <div className="w-24 h-24 bg-gray-100 rounded-lg p-2 flex items-center justify-center border border-gray-200">
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  disabled={uploading || saving}
                  className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:text-white hover:file:shadow-md disabled:opacity-50 transition-all"
                  style={{
                    "--file-bg": `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                    "--focus-ring-color": THEME.SECONDARY,
                  }}
                />
                <p className="text-xs text-gray-500 mt-2">
                  Recommended: 200x200px (PNG, JPG, or WebP). Max 5MB.
                </p>
                {errors.logo && (
                  <p className="text-red-500 text-xs mt-1">{errors.logo}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="settings-section bg-white rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Contact Information
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="salonPhone"
              value={formData.salonPhone}
              onChange={handleInputChange}
              placeholder="Enter salon phone number"
              className={`w-full px-4 py-2 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 ${
                errors.salonPhone ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.salonPhone && (
              <p className="text-red-500 text-xs mt-1">{errors.salonPhone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="salonEmail"
              value={formData.salonEmail}
              onChange={handleInputChange}
              placeholder="Enter salon email"
              className={`w-full px-4 py-2 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 ${
                errors.salonEmail ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.salonEmail && (
              <p className="text-red-500 text-xs mt-1">{errors.salonEmail}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              WhatsApp Number
            </label>
            <input
              type="tel"
              name="salonWhatsapp"
              value={formData.salonWhatsapp}
              onChange={handleInputChange}
              placeholder="Enter WhatsApp number (optional)"
              className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <textarea
              name="salonAddress"
              value={formData.salonAddress}
              onChange={handleInputChange}
              placeholder="Enter salon address"
              rows="3"
              className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Regional Settings */}
      <div className="settings-section bg-white rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Regional Settings
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select
              name="timezone"
              value={formData.timezone}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              name="currency"
              value={formData.currency}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              {currencies.map((curr) => (
                <option key={curr} value={curr}>
                  {curr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className="px-6 py-2 text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
            boxShadow: "0 4px 6px rgba(212, 51, 101, 0.15)",
          }}
        >
          {uploading ? "Uploading..." : saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default GeneralSettings;
