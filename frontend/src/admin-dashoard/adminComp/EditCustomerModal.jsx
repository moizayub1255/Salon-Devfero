import React, { useState } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const EditCustomerModal = ({ user, onClose, onSaved }) => {
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email)
      return toast.push("Name and email required", "error");
    setLoading(true);
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      const res = await fetch(`${USER_API_BASE}/users/${user._id || user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.push(data.message || "Failed to update user", "error");
        setLoading(false);
        return;
      }
      toast.push("Customer updated successfully", "success");
      onSaved && onSaved();
    } catch (err) {
      console.error(err);
      toast.push("Failed to update user", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="card rounded-2xl p-8 w-full max-w-md shadow-xl">
        <h3
          className="text-xl font-semibold text-center mb-6"
          style={{ color: THEME.SECONDARY }}
        >
          Edit Customer
        </h3>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Name */}
          <div className="flex items-center gap-4">
            <label className="w-32 text-sm font-medium">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="flex-1 bg-gray-100 rounded-lg px-4 py-2 outline-none focus:ring-2"
              style={{ focusRingColor: THEME.SECONDARY }}
            />
          </div>

          {/* Email */}
          <div className="flex items-center gap-4">
            <label className="w-32 text-sm font-medium">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="flex-1 bg-gray-100 rounded-lg px-4 py-2 outline-none focus:ring-2"
              style={{ focusRingColor: THEME.SECONDARY }}
            />
          </div>

          {/* Phone */}
          <div className="flex items-center gap-4">
            <label className="w-32 text-sm font-medium">Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="flex-1 bg-gray-100 rounded-lg px-4 py-2 outline-none focus:ring-2"
              style={{ focusRingColor: THEME.SECONDARY }}
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 text-white py-2.5 rounded-lg font-semibold transition disabled:opacity-60"
            style={{
              background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
            }}
          >
            {loading ? "Saving..." : "Done"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditCustomerModal;
