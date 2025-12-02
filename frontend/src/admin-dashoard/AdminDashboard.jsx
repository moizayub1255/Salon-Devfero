import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import AdminStats from "./adminComp/AdminStats";
import AdminServices from "./adminComp/AdminServices";
import AdminCustomers from "./adminComp/AdminCustomers";
import Sidebar from "./Sidebar";
import HeaderCard from "./adminComp/HeaderCard";

// New modern dashboard components
import TopNav from "../components/admin/TopNav";
import StatCard from "../components/admin/StatCard";
import DaySchedule from "../components/admin/DaySchedule";
import UpcomingList from "../components/admin/UpcomingList";
import LineChart from "../components/admin/LineChart";
import "../components/admin/admin-dashboard.css";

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
  const [leaveRequests, setLeaveRequests] = useState([]);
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
    loadLeaveRequests();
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

  const loadLeaveRequests = async () => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) return;

      // Try backend first
      try {
        const res = await fetch(`${USER_API_BASE}/leave-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setLeaveRequests(data.data?.requests || []);
          return;
        }
      } catch (e) {
        console.log("Backend leave requests not available, using localStorage");
      }

      // Fallback to localStorage
      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]"
      );
      setLeaveRequests(requests);
    } catch (error) {
      console.error("Error loading leave requests:", error);
    }
  };

  const handleApproveLeave = async (leaveId) => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      // Try backend first
      try {
        const res = await fetch(
          `${USER_API_BASE}/leave-requests/${leaveId}/approve`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ approvedBy: adminUser?._id }),
          }
        );

        if (res.ok) {
          toast.push("Leave request approved", "success");
          loadLeaveRequests();
          return;
        }
      } catch (e) {
        console.log("Backend approval not available, using localStorage");
      }

      // Fallback to localStorage
      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]"
      );
      const updated = requests.map((r) =>
        r.id === leaveId
          ? {
              ...r,
              status: "Approved",
              approvedBy: adminUser?._id,
              approvedAt: new Date().toISOString(),
            }
          : r
      );
      localStorage.setItem("leaveRequests", JSON.stringify(updated));
      setLeaveRequests(updated);
      toast.push("Leave request approved", "success");
    } catch (error) {
      console.error("Error approving leave:", error);
      toast.push("Error approving leave request", "error");
    }
  };

  const handleRejectLeave = async (leaveId, reason = "") => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      // Try backend first
      try {
        const res = await fetch(
          `${USER_API_BASE}/leave-requests/${leaveId}/reject`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              rejectionReason: reason,
              rejectedBy: adminUser?._id,
            }),
          }
        );

        if (res.ok) {
          toast.push("Leave request rejected", "success");
          loadLeaveRequests();
          return;
        }
      } catch (e) {
        console.log("Backend rejection not available, using localStorage");
      }

      // Fallback to localStorage
      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]"
      );
      const updated = requests.map((r) =>
        r.id === leaveId
          ? {
              ...r,
              status: "Rejected",
              rejectionReason: reason,
              rejectedBy: adminUser?._id,
              rejectedAt: new Date().toISOString(),
            }
          : r
      );
      localStorage.setItem("leaveRequests", JSON.stringify(updated));
      setLeaveRequests(updated);
      toast.push("Leave request rejected", "success");
    } catch (error) {
      console.error("Error rejecting leave:", error);
      toast.push("Error rejecting leave request", "error");
    }
  };

  const [mobileOpen, setMobileOpen] = useState(false);

  // Poll for real-time updates every 10 seconds
  useEffect(() => {
    const iv = setInterval(() => {
      loadBookings();
      loadCatalog();
      loadUsers();
      loadLeaveRequests();
    }, 10000);
    return () => clearInterval(iv);
  }, []);

  const totalRevenue = bookings.reduce(
    (s, b) => s + (parseFloat(b.amount || b.price || b.total || 0) || 0),
    0
  );
  const appointmentsToday = (bookings || []).filter((b) => {
    try {
      return (
        new Date(b.startTime || b.createdAt).toDateString() ===
        new Date().toDateString()
      );
    } catch (e) {
      return false;
    }
  }).length;

  // monthly totals (last 12 months)
  const now = new Date();
  const monthlyTotals = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const total = (bookings || []).reduce((s, b) => {
      const t = new Date(b.startTime || b.createdAt || 0);
      return t >= monthStart && t < monthEnd
        ? s + (parseFloat(b.amount || b.price || b.total || 0) || 0)
        : s;
    }, 0);
    return Math.round(total);
  });

  return (
    <div>
      <div className="relative bg-gray-100">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <main className="md:ml-64 p-6 max-w-7xl mx-auto">
          <TopNav adminUser={adminUser} onLogout={handleLogout} />

          <div className="mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                title="Total Customers"
                value={users.length || 0}
                change="+2.8%"
              />
              <StatCard
                title="Total Revenue"
                value={`$ ${totalRevenue.toLocaleString()}`}
                change="-0.8%"
              />
              <StatCard
                title="Appointments Today"
                value={appointmentsToday}
                change="+1.2%"
              />
            </div>

            <div className="admin-grid mt-6">
              <div>
                <div className="space-y-6">
                  <DaySchedule bookings={bookings} />
                  <LineChart data={monthlyTotals} />
                </div>

                {/* <div className="mt-6 card">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    Overview
                  </h3>
                  <AdminStats
                    bookings={bookings}
                    users={users}
                    staffUsers={staffUsers}
                    services={services}
                  />
                </div> */}
              </div>

              <aside className="admin-right space-y-4">
                <UpcomingList bookings={bookings} />

                {/* Leave Requests Card */}
                {leaveRequests.length > 0 && (
                  <div className="card bg-white rounded-lg shadow">
                    <h4 className="text-sm font-semibold text-gray-800 mb-3">
                      Pending Leave Requests (
                      {
                        leaveRequests.filter((r) => r.status === "Pending")
                          .length
                      }
                      )
                    </h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {leaveRequests
                        .filter((r) => r.status === "Pending")
                        .map((request) => (
                          <div
                            key={request.id}
                            className="p-2 border border-yellow-200 bg-yellow-50 rounded text-xs"
                          >
                            <p className="font-medium text-gray-900">
                              {request.staffName}
                            </p>
                            <p className="text-gray-600 text-xs">
                              {new Date(request.leaveDate).toLocaleDateString()}
                            </p>
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => handleApproveLeave(request.id)}
                                className="flex-1 px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  const reason = prompt("Rejection reason:");
                                  if (reason)
                                    handleRejectLeave(request.id, reason);
                                }}
                                className="flex-1 px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* <div className="card">
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">
                    Quick Actions
                  </h4>
                  <div className="flex flex-col gap-2">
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
                </div> */}
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
