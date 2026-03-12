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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const stored = localStorage.getItem("user");
      if (!stored) return toast.push("Not signed in", "error");
      const u = JSON.parse(stored);

      // Build payload with only changed fields
      const payload = {};
      if (form.name !== (serverUser?.name || initialUser?.name || ""))
        payload.name = form.name;
      if (form.email !== (serverUser?.email || initialUser?.email || ""))
        payload.email = form.email;
      if (form.phone !== (serverUser?.phone || initialUser?.phone || ""))
        payload.phone = form.phone;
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
        toast.push("Profile updated", "success");
        onClose?.();
        setForm((f) => ({ ...f, password: "" }));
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

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-3">Edit Profile</h3>
      {loading ? (
        <div className="text-gray-500">Loading...</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2 border rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
              className="w-full px-3 py-2 border rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) =>
                setForm((f) => ({ ...f, phone: e.target.value }))
              }
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Password (leave blank to keep)
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm((f) => ({ ...f, password: e.target.value }))
              }
              className="w-full px-3 py-2 border rounded"
              placeholder="New password (optional)"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-white rounded hover:opacity-90 transition"
              style={{ backgroundColor: THEME.PRIMARY }}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditProfile;
