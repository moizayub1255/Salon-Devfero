import React, { useState, useMemo } from "react";
import Avatar from "../../components/Avatar";
import AddStaffModal from "./AddStaffModal";
import EditStaffModal from "./EditStaffModal";
import { useToast } from "../../components/Toast";

const AdminStaff = ({
  staffUsers,
  services,
  usersMap = {},
  limit = null,
  onStaffAdded = () => {},
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [localStaff, setLocalStaff] = useState(staffUsers || []);
  const toast = useToast();

  const USER_API_BASE =
    import.meta.env.VITE_USER_API || "http://localhost:4002/api";
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

  // Keep a local copy so we can update UI immediately without forcing a full page reload
  React.useEffect(() => {
    setLocalStaff(staffUsers || []);
  }, [staffUsers]);

  const filtered = useMemo(() => {
    const source = localStaff || [];
    if (!query || !query.trim()) return source;
    const q = query.trim().toLowerCase();
    return source.filter(
      (s) =>
        (s.name || "").toLowerCase().includes(q) ||
        (s.staffId || "").toLowerCase().includes(q) ||
        (s.email || usersMap[s.staffId]?.email || "").toLowerCase().includes(q)
    );
  }, [localStaff, query, usersMap]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (sortBy === "name") {
      arr.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    } else if (sortBy === "recent") {
      arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return limit ? arr.slice(0, limit) : arr;
  }, [filtered, sortBy, limit]);

  const handleAddStaff = async (formData) => {
    setIsLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error"
        );
        setIsLoading(false);
        return;
      }

      // Step 1: Create staff user in user-service
      const userRes = await fetch(`${USER_API_BASE}/users/staff`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          password: formData.password,
        }),
      });

      const userData = await userRes.json();

      if (!userRes.ok || !userData.success) {
        toast.push(userData.message || "Failed to create staff user", "error");
        setIsLoading(false);
        return;
      }

      const createdUser = userData.data;

      // Step 2: Create corresponding staff record in booking-service with custom staffId
      const staffRes = await fetch(`${API_BASE}/admin/staff`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          staffId: formData.staffId,
          name: createdUser.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          services: formData.services || [],
        }),
      });

      const staffData = await staffRes.json();

      if (!staffRes.ok || !staffData.success) {
        toast.push(
          staffData.message || "Staff created but could not link to services",
          "warning"
        );
      } else {
        // Update user with staffId reference
        try {
          await fetch(
            `${USER_API_BASE}/users/${createdUser._id || createdUser.id}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ staffId: formData.staffId }),
            }
          );
        } catch (e) {
          console.warn("Failed to attach staffId to user profile", e);
        }

        toast.push("Staff member added successfully!", "success");
        // Optimistically add to local list so UI updates immediately
        try {
          if (staffData && staffData.data) {
            setLocalStaff((prev) => [staffData.data, ...(prev || [])]);
          }
        } catch (e) {}
      }

      // Close modal and refresh
      setShowAddModal(false);
      onStaffAdded();
    } catch (error) {
      console.error("Error adding staff:", error);
      toast.push(
        "An error occurred while adding staff: " + error.message,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditStaff = async (formData) => {
    setIsLoading(true);
    try {
      if (!selectedStaff) {
        toast.push("No staff member selected", "error");
        setIsLoading(false);
        return;
      }

      const updateRes = await fetch(
        `${API_BASE}/admin/staff/${selectedStaff._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            services: formData.services,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
          }),
        }
      );

      const updateData = await updateRes.json();

      if (!updateRes.ok || !updateData.success) {
        toast.push(
          updateData.message || "Failed to update staff member",
          "error"
        );
      } else {
        // update local staff list immediately
        try {
          const updated = updateData.data;
          setLocalStaff((prev) =>
            (prev || []).map((s) => (s._id === updated._id ? updated : s))
          );
        } catch (e) {}
        // Also update corresponding user (email/phone/name) if available
        const userObj = usersMap[selectedStaff.staffId];
        const localUser = JSON.parse(localStorage.getItem("user"));
        const token = localUser?.token;

        if (userObj && token) {
          try {
            const body = {
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              role: formData.role,
            };
            if (formData.password && formData.password.length >= 6)
              body.password = formData.password;
            await fetch(`${USER_API_BASE}/users/${userObj._id || userObj.id}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(body),
            });
          } catch (e) {
            console.warn("Failed to update user-service profile", e);
            toast.push(
              "Staff updated but failed to update user profile",
              "warning"
            );
          }
        } else if (userObj && !token) {
          toast.push(
            "Staff updated but could not update user (missing auth)",
            "warning"
          );
        }

        toast.push("Staff member updated successfully!", "success");
        setShowEditModal(false);
        setSelectedStaff(null);
        onStaffAdded();
      }
    } catch (error) {
      console.error("Error updating staff:", error);
      toast.push(
        "An error occurred while updating staff: " + error.message,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteStaff = async (staff) => {
    // deprecated; use modal-confirm flow
    return;
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openDeleteModal = (staff) => {
    setDeleteTarget(staff);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    const staff = deleteTarget;
    if (!staff) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/staff/${staff._id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.push(json.message || "Failed to delete staff", "error");
      } else {
        setLocalStaff((prev) =>
          (prev || []).filter((s) => s._id !== staff._id)
        );
        toast.push("Staff member deleted", "success");

        // best-effort: remove user in user-service
        const userObj = usersMap[staff.staffId];
        const local = JSON.parse(localStorage.getItem("user"));
        const token = local?.token;
        if (userObj && token) {
          try {
            await fetch(`${USER_API_BASE}/users/${userObj._id || userObj.id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
          } catch (e) {
            console.warn("Failed to delete user in user-service", e);
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.push("Error deleting staff: " + e.message, "error");
    } finally {
      setIsLoading(false);
      setShowDeleteModal(false);
      setDeleteTarget(null);
    }
  };

  const openEditModal = (staff) => {
    setSelectedStaff(staff);
    setShowEditModal(true);
  };

  return (
<<<<<<< Updated upstream
    <section className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {limit ? "Recent Staff Members" : "Staff Members"}
        </h2>
        {!limit && (
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm text-gray-600 mr-2">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 border border-gray-300 rounded-lg text-sm cursor-pointer"
              >
                <option value="name">Name (A-Z)</option>
                <option value="recent">Recent</option>
              </select>
            </div>
=======
    <section className="mb-3">
      {/* Header and Filters */}
      {!limit && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-3xl font-bold text-white">Staff Members</h2>
>>>>>>> Stashed changes
            <button
              title="Search staff"
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M21 21l-4.35-4.35"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="11"
                  cy="11"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 bg-gradient-to-r from-purple-400 to-purple-500 text-white rounded-lg font-semibold hover:from-purple-500 hover:to-purple-600 transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              Add Staff
            </button>
          </div>
        )}
      </div>

      {!limit && searchOpen && (
        <div className="mb-6 flex gap-2">
          <input
            placeholder="Search Here"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <button
            onClick={() => setQuery("")}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-purple-100 to-purple-100 border-b border-gray-200">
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
                    Role
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Services Assigned
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <p className="text-gray-400">
                      {limit
                        ? "No staff members available"
                        : "No staff members yet. Click 'Add Staff' to create one."}
                    </p>
                  </td>
                </tr>
              )}
              {sorted.map((staff) => {
                // derive assigned services from the staff.services array (authoritative)
                const assignedServices = services.filter((svc) =>
                  (staff.services || []).includes(svc.key)
                );
                return (
                  <tr
                    key={staff._id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm font-mono text-gray-700">
                        {staff.staffId}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          user={{
                            name: staff.name || "Staff",
                            profileImage: staff.profileImage || null,
                          }}
                          size="sm"
                        />
                        <span className="text-sm font-medium text-gray-800">
                          {staff.name || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {staff.email || usersMap[staff.staffId]?.email || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {staff.role || usersMap[staff.staffId]?.role || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {assignedServices.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {assignedServices.map((svc) => (
                            <span
                              key={svc.key}
                              className="inline-block px-3 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full"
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
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(staff)}
                          title="Edit staff"
                          className="p-2 rounded-lg hover:bg-purple-100 transition-colors text-purple-600 hover:text-purple-700 cursor-pointer"
                        >
                          <svg
                            className="w-5 h-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          onClick={() => openDeleteModal(staff)}
                          title="Delete staff"
                          className="p-2 rounded-lg hover:bg-red-100 transition-colors text-red-600 hover:text-red-700 cursor-pointer"
                        >
                          <svg
                            className="w-5 h-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M3 6h18"></path>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                            <path d="M10 11v6"></path>
                            <path d="M14 11v6"></path>
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        {limit ? (
          <span>Showing {sorted.length} staff members</span>
        ) : (
          <span>
            Showing {sorted.length} of {staffUsers?.length || 0} staff members
          </span>
        )}
      </div>

      {showAddModal && (
        <AddStaffModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddStaff}
          isLoading={isLoading}
          services={services}
        />
      )}

      {showEditModal && (
        <EditStaffModal
          staff={selectedStaff}
          user={selectedStaff ? usersMap[selectedStaff.staffId] : null}
          onClose={() => {
            setShowEditModal(false);
            setSelectedStaff(null);
          }}
          onSubmit={handleEditStaff}
          isLoading={isLoading}
          services={services}
        />
      )}

      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4 p-6">
            <h3 className="text-lg font-semibold mb-2">Delete Staff</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete{" "}
              <span className="font-medium">
                {deleteTarget.name || deleteTarget.staffId}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminStaff;
