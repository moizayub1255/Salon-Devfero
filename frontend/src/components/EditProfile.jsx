import React, { useEffect, useState, useRef } from "react";
import { useToast } from "./Toast";
import { THEME } from "../config/theme";

const USER_API = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const EditProfile = ({ initialUser, onClose }) => {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [serverUser, setServerUser] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Load authoritative data from server
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const stored = localStorage.getItem("user");
        if (!stored) return;
        const u = JSON.parse(stored);
        const res = await fetch(`${USER_API}/auth/profile`, {
          headers: { Authorization: `Bearer ${u.token}` },
        });
        const data = await res.json();
        if (data.success && data.user) {
          const su = data.user;
          setServerUser(su);
          setForm({
            name: su.name || "",
            email: su.email || "",
            phone: su.phone || "",
            password: "",
          });
          // Set initial photo preview if available
          if (su.profileImage) {
            const isAbsolute =
              /^https?:\/\//i.test(su.profileImage) ||
              su.profileImage.startsWith("/");
            const imgUrl = isAbsolute ? su.profileImage : `/${su.profileImage}`;
            setPhotoPreview(imgUrl);
          }
        } else {
          // fallback to initialUser (from localStorage)
          if (initialUser)
            setForm({
              name: initialUser.name || "",
              email: initialUser.email || "",
              phone: initialUser.phone || "",
              password: "",
            });
          if (initialUser?.profileImage) {
            const isAbsolute =
              /^https?:\/\//i.test(initialUser.profileImage) ||
              initialUser.profileImage.startsWith("/");
            const imgUrl = isAbsolute
              ? initialUser.profileImage
              : `/${initialUser.profileImage}`;
            setPhotoPreview(imgUrl);
          }
        }
      } catch (e) {
        console.error(e);
        if (initialUser)
          setForm({
            name: initialUser.name || "",
            email: initialUser.email || "",
            phone: initialUser.phone || "",
            password: "",
          });
        if (initialUser?.profileImage) {
          const isAbsolute =
            /^https?:\/\//i.test(initialUser.profileImage) ||
            initialUser.profileImage.startsWith("/");
          const imgUrl = isAbsolute
            ? initialUser.profileImage
            : `/${initialUser.profileImage}`;
          setPhotoPreview(imgUrl);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [initialUser]);

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      newErrors.email = "Valid email is required";
    }
    if (form.password && form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.push("Please select a valid image file", "error");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.push("Image size must be less than 5MB", "error");
      return;
    }

    setProfilePhoto(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoRemove = () => {
    setProfilePhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      const stored = localStorage.getItem("user");
      if (!stored) return toast.push("Not signed in", "error");
      const u = JSON.parse(stored);

      // Build FormData to handle both file upload and other fields
      const formData = new FormData();

      // Add profile image if selected
      if (profilePhoto) {
        setUploadingPhoto(true);
        formData.append("profileImage", profilePhoto);
      }

      // Add other fields only if changed
      if (form.name !== (serverUser?.name || initialUser?.name || ""))
        formData.append("name", form.name.trim());
      if (form.email !== (serverUser?.email || initialUser?.email || ""))
        formData.append("email", form.email.trim());
      if (form.phone !== (serverUser?.phone || initialUser?.phone || ""))
        formData.append("phone", form.phone.trim());
      if (form.password && form.password.trim().length > 0)
        formData.append("password", form.password);

      // Check if there are any changes
      if (!profilePhoto && formData.entries().next().done) {
        toast.push("No changes to update", "info");
        setSaving(false);
        return;
      }

      // Single request handles both file upload and profile update
      const res = await fetch(`${USER_API}/users/${u.id || u._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${u.token}`,
          // Don't set Content-Type header - browser will set it with boundary for multipart/form-data
        },
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.data) {
        // Update localStorage user object with returned fields (keep token)
        const updated = Object.assign({}, u, data.data);
        // Ensure token preserved
        if (!updated.token) updated.token = u.token;
        localStorage.setItem("user", JSON.stringify(updated));
        try {
          window.dispatchEvent(new Event("userChanged"));
        } catch (e) {}
        toast.push("Profile updated successfully", "success");
        onClose?.();
        setForm((f) => ({ ...f, password: "" }));
        setProfilePhoto(null);
        setErrors({});
      } else {
        toast.push(data.message || "Failed to update profile", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to update profile", "error");
    } finally {
      setSaving(false);
      setUploadingPhoto(false);
    }
  };

  const hasError = (field) => !!errors[field];

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="loading w-8 h-8 border-2 border-gray-200 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Profile Photo Section */}
          <div className="pb-4 border-b border-gray-200">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Profile Photo (optional)
            </label>
            <div className="flex items-center gap-4">
              <div className="relative">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Profile preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center border-2 border-gray-200">
                    <svg
                      className="w-10 h-10 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  disabled={saving || uploadingPhoto}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving || uploadingPhoto}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {uploadingPhoto ? "Uploading..." : "Choose Photo"}
                </button>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={handlePhotoRemove}
                    disabled={saving || uploadingPhoto}
                    className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Max 5MB. JPG, PNG, GIF
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }));
                if (errors.name) setErrors((err) => ({ ...err, name: "" }));
              }}
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all focus:ring-2 focus:ring-offset-2 focus:ring-primary/20 ${
                hasError("name")
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-200 focus:border-primary"
              } bg-white shadow-sm`}
              placeholder="Enter your full name"
              required
              disabled={saving || uploadingPhoto}
            />
            {hasError("name") && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }));
                if (errors.email) setErrors((err) => ({ ...err, email: "" }));
              }}
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all focus:ring-2 focus:ring-offset-2 focus:ring-primary/20 ${
                hasError("email")
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-200 focus:border-primary"
              } bg-white shadow-sm`}
              placeholder="your@email.com"
              required
              disabled={saving || uploadingPhoto}
            />
            {hasError("email") && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Phone (optional)
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) =>
                setForm((f) => ({ ...f, phone: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-offset-2 focus:ring-primary/20 bg-white shadow-sm transition-all disabled:opacity-50"
              placeholder="Enter phone number"
              disabled={saving || uploadingPhoto}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              New Password (leave blank to keep current)
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => {
                setForm((f) => ({ ...f, password: e.target.value }));
                if (errors.password)
                  setErrors((err) => ({ ...err, password: "" }));
              }}
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all focus:ring-2 focus:ring-offset-2 focus:ring-primary/20 ${
                hasError("password")
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-200 focus:border-primary"
              } bg-white shadow-sm disabled:opacity-50`}
              placeholder="Enter new password (min 6 chars)"
              disabled={saving || uploadingPhoto}
            />
            {hasError("password") && (
              <p className="mt-1 text-sm text-red-600">{errors.password}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="flex-1 font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(to right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                color: "white",
              }}
            >
              {saving || uploadingPhoto ? (
                <>
                  <div className="loading w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 inline-block"></div>
                  {uploadingPhoto ? "Uploading..." : "Saving..."}
                </>
              ) : (
                "Save Changes"
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:opacity-50"
              disabled={saving || uploadingPhoto}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditProfile;
