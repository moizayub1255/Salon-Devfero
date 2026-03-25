import React, { useEffect, useState } from "react";
import { useToast } from "./Toast";
import { THEME } from "../config/theme";

const USER_API = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const EditProfile = ({ initialUser, onClose }) => {
  const toast = useToast();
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
        } else {
          // fallback to initialUser (from localStorage)
          if (initialUser)
            setForm({
              name: initialUser.name || "",
              email: initialUser.email || "",
              phone: initialUser.phone || "",
              password: "",
            });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      const stored = localStorage.getItem("user");
      if (!stored) return toast.push("Not signed in", "error");
      const u = JSON.parse(stored);

      // Build payload with only changed fields
      const payload = {};
      if (form.name !== (serverUser?.name || initialUser?.name || ""))
        payload.name = form.name.trim();
      if (form.email !== (serverUser?.email || initialUser?.email || ""))
        payload.email = form.email.trim();
      if (form.phone !== (serverUser?.phone || initialUser?.phone || ""))
        payload.phone = form.phone.trim();
      if (form.password && form.password.trim().length > 0)
        payload.password = form.password;

      if (Object.keys(payload).length === 0) {
        toast.push("No changes to update", "info");
        return;
      }

      const res = await fetch(`${USER_API}/users/${u.id || u._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${u.token}`,
        },
        body: JSON.stringify(payload),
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
        setErrors({});
      } else {
        toast.push(data.message || "Failed to update profile", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to update profile", "error");
    } finally {
      setSaving(false);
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
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-offset-2 focus:ring-primary/20 bg-white shadow-sm transition-all"
              placeholder="Enter phone number"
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
              } bg-white shadow-sm`}
              placeholder="Enter new password (min 6 chars)"
            />
            {hasError("password") && (
              <p className="mt-1 text-sm text-red-600">{errors.password}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(to right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                color: "white",
              }}
            >
              {saving ? (
                <>
                  <div className="loading w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 inline-block"></div>
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gray-200"
              disabled={saving}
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
