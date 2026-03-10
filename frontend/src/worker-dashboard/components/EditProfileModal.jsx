import React, { useEffect, useState } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const USER_API = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const EditProfileModal = ({ isOpen, onClose, initialUser }) => {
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

  // Load authoritative data from server when modal opens
  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, initialUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const stored = localStorage.getItem("user");
      if (!stored) {
        toast.push("Not signed in", "error");
        return;
      }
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
        setForm((f) => ({ ...f, password: "" }));
        // Close modal on successful submission
        onClose();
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

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="worker-modal-overlay" onClick={handleBackdropClick}>
      <div className="worker-modal-content">
        {/* Modal Header */}
        <div className="worker-modal-header">
          <h3>Edit Profile</h3>
          <button
            className="worker-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div className="worker-modal-body">
          {loading ? (
            <div className="worker-modal-loading">Loading...</div>
          ) : (
            <form onSubmit={handleSubmit} className="worker-modal-form">
              <div className="worker-form-group">
                <label htmlFor="edit-name">Name</label>
                <input
                  type="text"
                  id="edit-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-email">Email</label>
                <input
                  type="email"
                  id="edit-email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-phone">Phone</label>
                <input
                  type="tel"
                  id="edit-phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-password">
                  Password (leave blank to keep)
                </label>
                <input
                  type="password"
                  id="edit-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder="New password (optional)"
                />
              </div>

              {/* Modal Footer */}
              <div className="worker-modal-footer">
                <button
                  type="button"
                  className="worker-btn worker-btn-secondary"
                  onClick={onClose}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="worker-btn worker-btn-primary"
                  disabled={saving}
                  style={{ backgroundColor: THEME.PRIMARY }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
