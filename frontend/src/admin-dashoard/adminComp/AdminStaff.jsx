import React, { useState, useMemo } from "react";
import Avatar from "../../components/Avatar";
import AddStaffModal from "./AddStaffModal";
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
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const USER_API_BASE =
    import.meta.env.VITE_USER_API || "http://localhost:4002/api";
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

  const filtered = useMemo(() => {
    if (!query || !query.trim()) return staffUsers || [];
    const q = query.trim().toLowerCase();
    return (staffUsers || []).filter(
      (s) =>
        (s.name || "").toLowerCase().includes(q) ||
        (s.staffId || "").toLowerCase().includes(q) ||
        (s.email || usersMap[s.staffId]?.email || "").toLowerCase().includes(q)
    );
  }, [staffUsers, query, usersMap]);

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
          services: [],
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

  return (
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
              className="px-6 py-2 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-lg font-semibold hover:from-rose-500 hover:to-pink-500 transition-all shadow-md hover:shadow-lg cursor-pointer"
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
            className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400"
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
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    <p className="text-gray-400">
                      {limit
                        ? "No staff members available"
                        : "No staff members yet. Click 'Add Staff' to create one."}
                    </p>
                  </td>
                </tr>
              )}
              {sorted.map((staff) => {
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
        />
      )}
    </section>
  );
};

export default AdminStaff;
