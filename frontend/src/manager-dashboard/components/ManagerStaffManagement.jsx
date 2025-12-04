import React, { useState, useMemo, useEffect } from "react";
import { useToast } from "../../components/Toast";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const ManagerStaffManagement = ({ staffMembers, onRefresh, loading }) => {
  const [searchQuery, setSearchQuery] = useState("");
  // empty string means show all statuses by default
  const [filterStatus, setFilterStatus] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
  });
  const toast = useToast();
  const [services, setServices] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadServices = async () => {
      try {
        const res = await fetch(`${API_BASE}/services`);
        if (!res.ok) return;
        const data = await res.json();
        if (mounted && data && data.data && Array.isArray(data.data.services)) {
          setServices(data.data.services);
        } else if (mounted && data && Array.isArray(data)) {
          // fallback if service returns array directly
          setServices(data);
        }
      } catch (e) {
        console.warn("Failed to load services", e);
      }
    };

    loadServices();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredStaff = useMemo(() => {
    let filtered = staffMembers || [];

    if (filterStatus && filterStatus !== "All") {
      filtered = filtered.filter((s) => s.status === filterStatus);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q) ||
          s.phone?.includes(q) ||
          (s.role || "").toLowerCase().includes(q) ||
          (s.specialization || "").toLowerCase().includes(q) ||
          (s.skills || "").toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [staffMembers, searchQuery, filterStatus]);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      const res = await fetch(`${USER_API_BASE}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          role: "Staff",
          status: "Active",
        }),
      });

      if (res.ok) {
        toast.push("Staff member added successfully", "success");
        setFormData({ name: "", email: "", phone: "", specialization: "" });
        setShowAddForm(false);
        onRefresh();
      } else {
        const err = await res.json();
        toast.push(err.message || "Failed to add staff member", "error");
      }
    } catch (error) {
      console.error("Error adding staff:", error);
      toast.push("Error adding staff member", "error");
    }
  };

  const handleEditStaff = async (e) => {
    e.preventDefault();
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      const res = await fetch(`${USER_API_BASE}/users/${editingStaff._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.push("Staff member updated successfully", "success");
        setFormData({ name: "", email: "", phone: "", specialization: "" });
        setEditingStaff(null);
        onRefresh();
      } else {
        const err = await res.json();
        toast.push(err.message || "Failed to update staff member", "error");
      }
    } catch (error) {
      console.error("Error updating staff:", error);
      toast.push("Error updating staff member", "error");
    }
  };

  const handleDeleteStaff = async (staffId) => {
    if (!confirm("Are you sure you want to delete this staff member?")) return;

    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      const res = await fetch(`${USER_API_BASE}/users/${staffId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        toast.push("Staff member deleted successfully", "success");
        onRefresh();
      } else {
        toast.push("Failed to delete staff member", "error");
      }
    } catch (error) {
      console.error("Error deleting staff:", error);
      toast.push("Error deleting staff member", "error");
    }
  };

  const handleEditClick = (staff) => {
    setEditingStaff(staff);
    setFormData({
      name: staff.name || "",
      email: staff.email || "",
      phone: staff.phone || "",
      specialization: staff.specialization || "",
    });
  };

  const handleCloseForm = () => {
    setShowAddForm(false);
    setEditingStaff(null);
    setFormData({ name: "", email: "", phone: "", specialization: "" });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-600 mt-1">Manage your salon staff members</p>
        </div>
        {/* <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-[#C59D5F] text-white rounded-lg hover:bg-[#b48c52] transition-colors font-medium"
        >
          + Add Staff Member
        </button> */}
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingStaff) && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editingStaff ? "Edit Staff Member" : "Add New Staff Member"}
          </h2>
          <form
            onSubmit={editingStaff ? handleEditStaff : handleAddStaff}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Specialization
                </label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) =>
                    setFormData({ ...formData, specialization: e.target.value })
                  }
                  placeholder="e.g., Hair Styling, Makeup"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={handleCloseForm}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C59D5F] text-white rounded-lg hover:bg-[#b48c52] transition-colors font-medium"
              >
                {editingStaff ? "Update Staff Member" : "Add Staff Member"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
            <option value="Deleted">Deleted</option>
            <option value="All">All</option>
          </select>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-rose-100 to-pink-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Staff ID
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Name
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Email
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Services Assigned
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="9"
                    className="px-6 py-4 text-center text-gray-600"
                  >
                    Loading staff members...
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td
                    colSpan="9"
                    className="px-6 py-4 text-center text-gray-600"
                  >
                    No staff members found
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => {
                  const assignedServices = services.filter((svc) =>
                    (svc.staffIds || []).includes(staff.staffId)
                  );
                  return (
                    <tr
                      key={staff._id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-mono text-gray-700">
                          {staff.staffId || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-800">
                          {staff.name || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">
                          {staff.email || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {assignedServices.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {assignedServices.map((svc) => (
                              <span
                                key={svc.key}
                                className="inline-block px-3 py-1 bg-rose-50 text-rose-700 text-xs font-medium rounded-full"
                              >
                                {svc.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">
                            No services assigned
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {filteredStaff.length > 0 && (
        <div className="text-sm text-gray-600 text-center">
          Showing {filteredStaff.length} of {staffMembers.length} staff members
        </div>
      )}
    </div>
  );
};

export default ManagerStaffManagement;
