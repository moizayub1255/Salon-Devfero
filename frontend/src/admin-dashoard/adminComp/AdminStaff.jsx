import React, { useState, useMemo } from "react";
import Avatar from "../../components/Avatar";
import { THEME } from "../../config/theme";

import AddStaffModal from "./AddStaffModal";
import EditStaffModal from "./EditStaffModal";
import { useToast } from "../../components/Toast";
import "./AdminStaff.css";

const AdminStaff = ({
  staffUsers,
  services,
  usersMap = {},
  limit = null,
  onStaffAdded = () => {},
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [localStaff, setLocalStaff] = useState(staffUsers || []);
  const [statusFilter, setStatusFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [showMenuId, setShowMenuId] = useState(null);
  const [search, setSearch] = useState("");
  const toast = useToast();

  const USER_API_BASE =
    import.meta.env.VITE_USER_API || "http://localhost:4002/api";
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

  // Keep a local copy so we can update UI immediately without forcing a full page reload
  React.useEffect(() => {
    setLocalStaff(staffUsers || []);
  }, [staffUsers]);

  // (Specialist filter removed)

  // Filter staff based on status, activity, and search
  const filtered = useMemo(() => {
    let source = localStaff || [];

    // Apply status filter (based on role)
    if (statusFilter !== "all") {
      source = source.filter((s) => {
        const staffRole = s.role || usersMap[s.staffId]?.role || "Staff";
        return staffRole.toLowerCase() === statusFilter.toLowerCase();
      });
    }

    // Apply activity filter (active/inactive)
    if (activityFilter && activityFilter !== "all") {
      source = source.filter((s) => {
        const isActive = typeof s.isActive === "boolean" ? s.isActive : true;
        return activityFilter === "active"
          ? isActive === true
          : isActive === false;
      });
    }

    // Apply search filter
    if (search && search.trim() !== "") {
      const q = search.trim().toLowerCase();
      source = source.filter((s) => {
        const name = (s.name || "").toLowerCase();
        const email = (
          s.email ||
          usersMap[s.staffId]?.email ||
          ""
        ).toLowerCase();
        const staffId = (s.staffId || "").toLowerCase();
        return name.includes(q) || email.includes(q) || staffId.includes(q);
      });
    }

    return source;
  }, [localStaff, statusFilter, usersMap, activityFilter, search]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    return limit ? arr.slice(0, limit) : arr;
  }, [filtered, limit]);

  const handleAddStaff = async (formData) => {
    setIsLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error",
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
          isActive:
            typeof formData.isActive === "boolean" ? formData.isActive : true,
        }),
      });

      const staffData = await staffRes.json();

      if (!staffRes.ok || !staffData.success) {
        toast.push(
          staffData.message || "Staff created but could not link to services",
          "warning",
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
            },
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
        "error",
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
            // include isActive flag (default true if not provided)
            isActive:
              typeof formData.isActive === "boolean" ? formData.isActive : true,
            // allow updating business-facing staffId
            staffId: formData.staffId,
          }),
        },
      );

      const updateData = await updateRes.json();

      if (!updateRes.ok || !updateData.success) {
        toast.push(
          updateData.message || "Failed to update staff member",
          "error",
        );
      } else {
        // update local staff list immediately
        try {
          const updated = updateData.data;
          setLocalStaff((prev) =>
            (prev || []).map((s) => (s._id === updated._id ? updated : s)),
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
              "warning",
            );
          }
        } else if (userObj && !token) {
          toast.push(
            "Staff updated but could not update user (missing auth)",
            "warning",
          );
        }

        // If role was changed, refetch and update the user's session in localStorage
        // so their dashboard access is immediately updated
        const roleChanged = formData.role !== (selectedStaff.role || "Staff");
        if (roleChanged && userObj && token) {
          try {
            const profileRes = await fetch(`${USER_API_BASE}/auth/profile`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (profileRes.ok) {
              const profileData = await profileRes.json();
              const updatedUser = profileData.user || profileData.data;
              if (updatedUser && updatedUser.role) {
                // Update localStorage with the new role
                const stored = JSON.parse(localStorage.getItem("user") || "{}");
                const newUser = {
                  ...stored,
                  ...updatedUser,
                  token: token,
                };
                localStorage.setItem("user", JSON.stringify(newUser));
                // Emit event so other components/windows know user changed
                window.dispatchEvent(new Event("userChanged"));
              }
            }
          } catch (e) {
            console.warn("Failed to refresh user session after role change", e);
          }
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
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Delete functionality removed: staff records are retained and cannot be deleted via UI

  const openEditModal = (staff) => {
    setSelectedStaff(staff);
    setShowEditModal(true);
  };

  return (
    <>
      {/* Header and Filters */}
      {!limit && (
        <div className="mb-6 mt-4">
          <div className="flex items-center justify-between mb-3 gap-4 flex-wrap">
            <h2 className="text-3xl font-bold text-black">Staff Members</h2>
            <div
              style={{
                position: "relative",
                minWidth: 220,
                maxWidth: 340,
                width: "100%",
              }}
            >
              <input
                type="text"
                placeholder="Search staff by name, email, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 38px 10px 16px",
                  borderRadius: "24px",
                  border: "1.5px solid #e0e0e0",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  fontSize: "1rem",
                  background: "#fff",
                  outline: "none",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#ff69b4")}
                onBlur={(e) => (e.target.style.borderColor = "#e0e0e0")}
              />
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#bbb",
                  pointerEvents: "none",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
              }}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl cursor-pointer hover:opacity-90"
              title="Add new staff member"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Staff
            </button>
          </div>

          {/* Filter Section */}
          <div className="flex flex-wrap gap-3 items-end">
            {/* Status Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Role
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 bg-white border border-gray-300 text-black text-sm rounded-lg hover:border-pink-400 focus:outline-none focus:ring-0 focus:border-pink-500 cursor-pointer transition-all font-medium"
              >
                <option value="all">All Roles</option>
                <option value="manager">Manager</option>
                <option value="staff">Staff</option>
              </select>
            </div>

            {/* Activity Filter (All / Active / Inactive) */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Status
              </label>
              <select
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
                className="px-4 py-2.5 bg-white border border-gray-300 text-black text-sm rounded-lg hover:border-pink-400 focus:outline-none focus:ring-0 focus:border-pink-500 cursor-pointer transition-all font-medium"
              >
                <option value="all">All Staff</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Staff Cards */}
      {sorted.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <p className="text-center text-gray-500 text-lg">
            {limit
              ? "No staff members available"
              : "No staff members found. Click 'Add Staff' to create one."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((staff) => {
            const assignedServices = services.filter((svc) =>
              (staff.services || []).includes(svc.key),
            );
            const staffName = staff.name || "N/A";
            const staffEmail =
              staff.email || usersMap[staff.staffId]?.email || "N/A";
            const staffRole =
              staff.role || usersMap[staff.staffId]?.role || "Staff";
            const firstLetter = staffName.charAt(0).toUpperCase();

            return (
              <div
                key={staff._id}
                style={{
                  borderColor:
                    (typeof staff.isActive === "boolean"
                      ? staff.isActive
                      : true) === false
                      ? "#d0d0d0"
                      : THEME.SECONDARY_LIGHT,
                }}
                className={`relative bg-white rounded-2xl p-6 shadow-md border transition-all hover:shadow-lg hover:border-opacity-100 ${
                  (typeof staff.isActive === "boolean"
                    ? staff.isActive
                    : true) === false
                    ? "staff-inactive"
                    : ""
                }`}
              >
                {/* Three-dot Menu */}
                <div className="absolute top-4 right-4">
                  <button
                    onClick={() =>
                      setShowMenuId(showMenuId === staff._id ? null : staff._id)
                    }
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-gray-900"
                    title="More options"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <circle cx="12" cy="5" r="2"></circle>
                      <circle cx="12" cy="12" r="2"></circle>
                      <circle cx="12" cy="19" r="2"></circle>
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {showMenuId === staff._id && (
                    <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden min-w-max">
                      <button
                        onClick={() => {
                          openEditModal(staff);
                          setShowMenuId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 transition-colors flex items-center gap-2"
                      >
                        <svg
                          className="w-4 h-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                      </button>
                    </div>
                  )}
                </div>

                {/* Avatar and Name Section */}
                <div className={`flex items-start gap-4 mb-4`}>
                  {/* Circular Avatar */}
                  <div className="flex-shrink-0">
                    {staff.profileImage ? (
                      <img
                        src={staff.profileImage}
                        alt={staffName}
                        style={{
                          borderColor: THEME.SECONDARY,
                        }}
                        className="w-14 h-14 rounded-full object-cover border-2"
                      />
                    ) : (
                      <div
                        style={{
                          background: `linear-gradient(to bottom right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                          borderColor: THEME.SECONDARY,
                        }}
                        className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg border-2 flex-shrink-0"
                      >
                        {firstLetter}
                      </div>
                    )}
                  </div>

                  {/* Name and Details */}
                  <div className="flex-1 pr-8">
                    <h3 className="text-lg font-bold text-black mb-1 line-clamp-1">
                      {staffName}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                      {staffEmail}
                    </p>
                    <p className="text-xs text-gray-500 font-mono">
                      ID: {staff.staffId}
                    </p>
                  </div>
                </div>

                {/* Role Badge and Activity */}
                <div className="mb-4 flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${
                      staffRole === "Manager" || staffRole === "manager"
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-blue-100 text-blue-800 border border-blue-300"
                    }`}
                  >
                    {staffRole}
                  </span>

                  {/* Inactive Badge */}
                  {(typeof staff.isActive === "boolean"
                    ? staff.isActive
                    : true) === false && (
                    <span className="ml-2 px-2 py-1 text-xs font-semibold rounded-full bg-gray-200 text-gray-700 border border-gray-300">
                      Inactive
                    </span>
                  )}
                </div>

                {/* Specialization Pill */}
                {staff.specialization && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-600 mb-2">Specialization</p>
                    <div className="bg-gray-50 px-3 py-2 rounded-full border border-gray-200">
                      <p className="text-sm text-gray-700 text-center">
                        {staff.specialization}
                      </p>
                    </div>
                  </div>
                )}

                {/* Services */}
                {assignedServices.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-600 mb-2">
                      Services Assigned
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {assignedServices.slice(0, 3).map((svc) => (
                        <span
                          key={svc.key}
                          className="inline-block px-2 py-1 text-xs font-medium rounded-md border"
                          style={{
                            backgroundColor: THEME.ADMIN_TAB_BG + "dd",
                            color: THEME.PRIMARY,
                            borderColor: THEME.PRIMARY + "88",
                          }}
                        >
                          {svc.name}
                        </span>
                      ))}
                      {assignedServices.length > 3 && (
                        <span className="inline-block px-2 py-1 text-xs text-gray-600">
                          +{assignedServices.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Summary */}
      <div className="mt-8 text-sm text-gray-600 text-center">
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

      {/* Deleted functionality removed: staff cannot be deleted from UI */}
    </>
  );
};

export default AdminStaff;
