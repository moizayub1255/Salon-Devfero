import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import AdminStats from "./adminComp/AdminStats";
import AdminUsers from "./adminComp/AdminUsers";
import AdminServices from "./adminComp/AdminServices";
import Sidebar from "./Sidebar";
import HeaderCard from "./adminComp/HeaderCard";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [usersById, setUsersById] = useState({});
  const [users, setUsers] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [walkInCustomers, setWalkInCustomers] = useState([]);
  const [adminUser, setAdminUser] = useState(null);
  const [svcForm, setSvcForm] = useState({
    key: "",
    name: "",
    duration: "",
    price: "",
    staffIds: [],
  });
  const [services, setServices] = useState([]);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const toast = useToast();
  const STATUSES = [
    "Pending",
    "Confirmed",
    "Checked-In",
    "In-Service",
    "Completed",
    "Cancelled",
    "No-Show",
  ];

  // Load admin user info from localStorage
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) {
        setAdminUser(user);
      }
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
    }
  }, []);

  // Logout function
  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("userChanged"));
      toast.push("Logged out successfully", "success");
      navigate("/signin");
    } catch (error) {
      console.error("Logout error:", error);
      toast.push("Error logging out", "error");
    }
  };

  // Add this function to handle user profile update from modal
  const handleUpdateUserProfile = async (updatedUser) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      const token = currentUser?.token;
      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error"
        );
        return;
      }
      const res = await fetch(
        `${USER_API_BASE}/users/${updatedUser._id || updatedUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            role: updatedUser.role,
            status: updatedUser.status,
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.push("User profile updated", "success");
        setTimeout(() => loadUsers(), 500);
      } else {
        toast.push(data.message || "Failed to update user profile", "error");
        loadUsers();
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.push("Failed to update user profile: " + error.message, "error");
      loadUsers();
    }
  };

  const loadBookings = async () => {
    try {
      const res = await fetch(`${API_BASE}/bookings`);
      const data = await res.json();

      if (!data.success) {
        toast.push("Failed to load bookings", "error");
        return;
      }

      const list = data.data?.bookings || [];

      // Gather distinct userIds
      const ids = Array.from(
        new Set(list.map((b) => b.userId).filter(Boolean))
      );

      // Build a local map for user objects
      let localUsersById = {};
      if (ids.length) {
        try {
          const currentUser = JSON.parse(localStorage.getItem("user"));
          const token = currentUser?.token;
          const ures = await fetch(
            `${USER_API_BASE}/users?ids=${encodeURIComponent(ids.join(","))}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: token ? `Bearer ${token}` : "",
              },
            }
          );

          // If unauthorized, surface a warning and stop attempting to map users
          if (ures.status === 401) {
            console.warn(
              "User service returned 401 when loading booking users"
            );
            toast.push(
              "Unauthorized when loading users. Please log in.",
              "error"
            );
          } else {
            const udata = await ures.json();
            if (udata.success && Array.isArray(udata.data?.users)) {
              udata.data.users.forEach((u) => {
                const name =
                  u.name ||
                  `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                  u.email ||
                  u._id ||
                  u.id;
                const userObj = {
                  id: u._id || u.id,
                  name,
                  email: u.email,
                  phone: u.phone || u.mobile || "",
                };
                if (u._id) localUsersById[u._id] = userObj;
                if (u.id) localUsersById[u.id] = userObj;
              });
            }
          }
        } catch (e) {
          console.warn("Failed to load users for bookings", e);
        }
      }

      if (Object.keys(localUsersById).length) {
        setUsersById(localUsersById);
      }

      setBookings(
        list.map((b) => ({
          ...b,
          userInfo: localUsersById[b.userId] || usersById[b.userId] || null,
          userName:
            (localUsersById[b.userId] && localUsersById[b.userId].name) ||
            (usersById[b.userId] && usersById[b.userId].name) ||
            b.userName ||
            b.userId ||
            "Guest",
        }))
      );
    } catch (err) {
      console.error(err);
      toast.push("Failed to load bookings", "error");
    }
  };

  useEffect(() => {
    if (!bookings.length) return;
    setBookings((prev) =>
      prev.map((b) => {
        const info = usersById[b.userId] || null;
        return {
          ...b,
          userInfo: info || b.userInfo || null,
          userName: (info && info.name) || b.userName || b.userId || "Guest",
        };
      })
    );
  }, [usersById]);

  const handleUpdateService = async (id, updates) => {
    try {
      const res = await fetch(`${API_BASE}/admin/services/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Service updated", "success");
        setEditingServiceId(null);
        setEditingService(null);
        loadCatalog();
      } else toast.push(data.message || "Failed to update service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update service", "error");
    }
  };

  const handleDeleteService = async (id) => {
    if (!confirm("Delete this service? This cannot be undone.")) return;
    try {
      const res = await fetch(`${API_BASE}/admin/services/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Service deleted", "success");
        loadCatalog();
      } else toast.push(data.message || "Failed to delete service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to delete service", "error");
    }
  };

  const loadCatalog = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      const data = await res.json();
      if (data.success && data.data) {
        // Normalize services
        const svcData = data.data.services;
        const normalizedServices = Array.isArray(svcData)
          ? svcData
          : Object.keys(svcData || {}).map((k) => ({
              key: k,
              ...(svcData[k] || {}),
            }));

        // Normalize staff
        const staffData = data.data.staff;
        const normalizedStaff = Array.isArray(staffData)
          ? staffData
          : Object.keys(staffData || {}).map((k) => ({
              staffId: k,
              ...(staffData[k] || {}),
            }));

        setServices(normalizedServices);
        setStaffUsers(normalizedStaff);
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to load catalog", "error");
    }
  };

  const loadWalkInCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE}/walk-in-payments`);
      const data = await res.json();
      if (data.success) {
        setWalkInCustomers(data.data.payments || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      const res = await fetch(`${USER_API_BASE}/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();

      if (data.success && data.data?.users) {
        const sortedUsers = data.data.users.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setUsers(sortedUsers);
        // Do NOT overwrite staffUsers here - staff list comes from booking-service
        // Merge loaded users into usersById map for lookup in bookings
        try {
          const map = {};
          sortedUsers.forEach((u) => {
            const id = u._id || u.id;
            if (!id) return;
            const name =
              u.name ||
              `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
              u.email ||
              id;
            map[id] = {
              id,
              name,
              email: u.email,
              phone: u.phone || u.mobile || "",
            };
          });
          setUsersById((prev) => ({ ...(prev || {}), ...map }));
        } catch (e) {
          console.warn("Failed to merge users into usersById", e);
        }
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.push("Error loading users: " + err.message, "error");
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Booking status updated", "success");
        loadBookings();
      } else toast.push(data.message || "Failed to update booking", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update booking", "error");
    }
  };

  useEffect(() => {
    loadBookings();
    loadCatalog();
    loadWalkInCustomers();
    loadUsers();
  }, []);

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/admin/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svcForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Service created", "success");
        setSvcForm({
          key: "",
          name: "",
          duration: "",
          price: "",
          staffIds: [],
        });
        loadCatalog();
      } else toast.push(data.message || "Failed", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to create service", "error");
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      const token = currentUser?.token;

      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error"
        );
        return;
      }
      // If assigning Staff role, prompt for unique staffId and create Staff in booking-service
      if (newRole === "Staff") {
        const userObj = users.find((u) => u._id === userId || u.id === userId);
        const defaultName = (userObj && (userObj.name || userObj.email)) || "";
        const staffId = window.prompt(
          `Provide a unique staff ID for ${defaultName} (e.g. STAFF001):`
        );
        if (!staffId) {
          // cancelled
          loadUsers();
          return;
        }

        // Create staff first in booking-service
        try {
          const csr = await fetch(`${API_BASE}/admin/staff`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              staffId,
              name: defaultName,
              services: [],
            }),
          });
          const cData = await csr.json();
          if (!cData.success) {
            toast.push(cData.message || "Failed to create staff", "error");
            loadCatalog();
            return;
          }

          // Now update the user role in user-service
          const res = await fetch(`${USER_API_BASE}/users/${userId}/role`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ role: newRole }),
          });
          const data = await res.json();
          if (res.ok && data.success) {
            toast.push(`User role updated to ${newRole}`, "success");
            setUsers((prevUsers) =>
              prevUsers.map((u) =>
                u._id === userId ? { ...u, role: newRole } : u
              )
            );
            // Also attach staffId to the user profile so staff can fetch their bookings
            try {
              await fetch(`${USER_API_BASE}/users/${userId}`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ staffId }),
              });
            } catch (e) {
              console.warn("Failed to attach staffId to user profile", e);
            }

            // Refresh staff and services
            setTimeout(() => {
              loadCatalog();
              loadUsers();
            }, 300);
          } else {
            // Rollback staff creation
            try {
              await fetch(`${API_BASE}/admin/staff/${cData.data._id}`, {
                method: "DELETE",
              });
            } catch (e) {
              console.warn(
                "Failed to rollback staff after user role update failure",
                e
              );
            }
            toast.push(
              data.message || `Failed to update user role: ${res.statusText}`,
              "error"
            );
            loadUsers();
            loadCatalog();
          }
        } catch (err) {
          console.error(err);
          toast.push("Failed to create staff / update role", "error");
          loadUsers();
          loadCatalog();
        }

        return;
      }

      // Non-staff role update (existing behavior)
      const res = await fetch(`${USER_API_BASE}/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.push(`User role updated to ${newRole}`, "success");
        setUsers((prevUsers) =>
          prevUsers.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
        setTimeout(() => loadUsers(), 500);
      } else {
        toast.push(
          data.message || `Failed to update user role: ${res.statusText}`,
          "error"
        );
        loadUsers();
      }
    } catch (error) {
      console.error("Role update error:", error);
      toast.push("Failed to update user role: " + error.message, "error");
      loadUsers();
    }
  };

  const toggleStaffService = (staffId) => {
    setSvcForm((prev) => {
      const ids = prev.staffIds || [];
      if (ids.includes(staffId)) {
        return { ...prev, staffIds: ids.filter((id) => id !== staffId) };
      } else {
        return { ...prev, staffIds: [...ids, staffId] };
      }
    });
  };

  const toggleEditingStaffService = (staffId) => {
    setEditingService((prev) => {
      const ids = prev.staffIds || [];
      if (ids.includes(staffId)) {
        return { ...prev, staffIds: ids.filter((id) => id !== staffId) };
      } else {
        return { ...prev, staffIds: [...ids, staffId] };
      }
    });
  };

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div>
      <div className="relative">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <main className="md:ml-64 p-6 max-w-7xl mx-auto">
          {/* Mobile top bar */}
          <div className="md:hidden flex items-center justify-between mb-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-md bg-white shadow-sm"
              aria-label="Open menu"
            >
              <svg
                className="w-6 h-6 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </button>
            <div className="text-lg font-semibold">Admin Dashboard</div>
            <div />
          </div>

          {/* Admin Header with User Info and Logout */}
          <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-emerald-50 to-amber-50 p-6 shadow-sm border border-white/60 mb-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-2xl font-extrabold text-emerald-700">
                  Welcome, {adminUser?.name || "Admin"}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Manage bookings, users and services
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-lg font-semibold hover:from-rose-600 hover:to-rose-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl whitespace-nowrap"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  ></path>
                </svg>
                Logout
              </button>
            </div>
          </div>

          <div className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">
                      Overview
                    </h2>
                    <AdminStats
                      bookings={bookings}
                      users={users}
                      staffUsers={staffUsers}
                      services={services}
                    />
                  </div>

                  <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">
                      Services
                    </h2>
                    <AdminServices
                      services={services}
                      staffUsers={staffUsers}
                      editingServiceId={editingServiceId}
                      editingService={editingService}
                      setEditingServiceId={setEditingServiceId}
                      setEditingService={setEditingService}
                      onUpdateService={handleUpdateService}
                      onDeleteService={handleDeleteService}
                      svcForm={svcForm}
                      setSvcForm={setSvcForm}
                      onCreateService={handleCreateService}
                      toggleStaffService={toggleStaffService}
                      toggleEditingStaffService={toggleEditingStaffService}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                  <h2 className="text-lg font-semibold text-gray-700 mb-4">
                    Users
                  </h2>
                  <AdminUsers
                    users={users}
                    onUpdateUserRole={handleUpdateUserRole}
                    onUpdateUserProfile={handleUpdateUserProfile}
                  />
                </div>
              </div>

              <aside className="space-y-6">
                <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                  <h3 className="text-md font-semibold text-gray-700 mb-3">
                    Upcoming Bookings
                  </h3>
                  <div className="space-y-3">
                    {(bookings || []).slice(0, 6).map((b) => (
                      <div
                        key={b._id || b.id || Math.random()}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                      >
                        <div>
                          <div className="text-sm font-medium text-gray-800">
                            {b.userName || b.userId || "Guest"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {b.serviceName || b.service || b.title || ""}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(
                            b.startTime || b.createdAt || Date.now()
                          ).toLocaleString()}
                        </div>
                      </div>
                    ))}
                    {!(bookings && bookings.length) && (
                      <div className="text-xs text-gray-400">
                        No upcoming bookings
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 h-64 shadow-sm border border-gray-100">
                  <h3 className="text-md font-semibold text-gray-700 mb-3">
                    Quick Actions
                  </h3>
                  <div className="flex flex-col gap-3">
                    <button className="py-2 px-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm">
                      Create Booking
                    </button>
                    <button className="py-2 px-3 rounded-lg bg-rose-50 text-rose-700 text-sm">
                      Add Service
                    </button>
                    <button className="py-2 px-3 rounded-lg bg-indigo-50 text-indigo-700 text-sm">
                      Invite Staff
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
