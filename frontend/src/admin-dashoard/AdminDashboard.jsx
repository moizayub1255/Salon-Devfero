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
import AdminLeaveRequests from "./adminComp/AdminLeaveRequests";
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
  const [showLeavePage, setShowLeavePage] = useState(false);
  const [cardRejectId, setCardRejectId] = useState(null);
  const [cardRejectReason, setCardRejectReason] = useState("");
  const [showCardRejectModal, setShowCardRejectModal] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileNotifOpen, setMobileNotifOpen] = useState(false);

  // State for tracking previous values and calculating trends
  const [previousStats, setPreviousStats] = useState({
    bookings: 0,
    revenue: 0,
    cancelledNoShows: 0,
  });
  const [statsLoaded, setStatsLoaded] = useState(false);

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
                  profileImage: u.profileImage || null,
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
        list.map((b) => {
          // Compute startTime from date + timeSlot if not provided
          let startTime = b.startTime;
          try {
            if (!startTime && b.date) {
              const d = new Date(b.date);
              if (!isNaN(d)) {
                const ds = d.toDateString();
                const rawTs = b.timeSlot || "00:00";
                const ts = String(rawTs).split("-")[0].trim();
                const dt = new Date(`${ds} ${ts}`);
                if (!isNaN(dt)) startTime = dt.toISOString();
              }
            }
          } catch (e) {}

          return {
            ...b,
            startTime,
            userInfo: localUsersById[b.userId] || usersById[b.userId] || null,
            userName:
              (localUsersById[b.userId] && localUsersById[b.userId].name) ||
              (usersById[b.userId] && usersById[b.userId].name) ||
              b.userName ||
              "Guest",
          };
        })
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
          userName: (info && info.name) || b.userName || "Guest",
        };
      })
    );
  }, [usersById]);

  // Initialize previous stats on first load
  useEffect(() => {
    if (!statsLoaded && bookings.length > 0) {
      const cancelledNoShowsCount = bookings.filter(
        (b) => b.status === "Cancelled" || b.status === "No-Show"
      ).length;
      const revenueTotal = bookings.reduce(
        (s, b) => s + (parseFloat(b.amount || b.price || b.total || 0) || 0),
        0
      );
      setPreviousStats({
        bookings: bookings.length,
        revenue: revenueTotal,
        cancelledNoShows: cancelledNoShowsCount,
      });
      setStatsLoaded(true);
    }
  }, [statsLoaded]);

  // Update previous stats after displaying trend for 3 seconds
  useEffect(() => {
    if (statsLoaded && bookings.length > 0) {
      const timer = setTimeout(() => {
        const cancelledNoShowsCount = bookings.filter(
          (b) => b.status === "Cancelled" || b.status === "No-Show"
        ).length;
        setPreviousStats({
          bookings: bookings.length,
          revenue: bookings.reduce(
            (s, b) =>
              s + (parseFloat(b.amount || b.price || b.total || 0) || 0),
            0
          ),
          cancelledNoShows: cancelledNoShowsCount,
        });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [bookings, statsLoaded]);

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
              profileImage: u.profileImage || null,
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
    // Subscribe to SSE for real-time leave updates (if token available)
    const stored = localStorage.getItem("user");
    const token = stored ? JSON.parse(stored).token : null;
    let es = null;
    if (token) {
      try {
        const streamUrl = `${USER_API_BASE}/leave-requests/stream?token=${encodeURIComponent(
          token
        )}`;
        es = new EventSource(streamUrl);
        es.addEventListener("leave-created", (ev) => {
          try {
            const data = JSON.parse(ev.data);
            setLeaveRequests((prev) => [data, ...prev]);
          } catch (e) {
            console.error(e);
          }
        });
        es.addEventListener("leave-updated", (ev) => {
          try {
            const data = JSON.parse(ev.data);
            setLeaveRequests((prev) =>
              prev.map((r) => (r._id === data._id ? data : r))
            );
          } catch (e) {
            console.error(e);
          }
        });
        es.onerror = (err) => console.warn("SSE error (admin):", err);
      } catch (e) {
        console.warn("Failed to open SSE for leave updates", e);
      }
    }

    // Listen for a frontend booking-created signal so dashboard updates immediately
    const handleBookingCreated = () => loadBookings();
    window.addEventListener("bookingCreated", handleBookingCreated);

    // cleanup
    return () => {
      try {
        if (es) es.close();
      } catch (e) {}
      try {
        window.removeEventListener("bookingCreated", handleBookingCreated);
      } catch (e) {}
    };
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
        r.id === leaveId || r._id === leaveId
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
        r.id === leaveId || r._id === leaveId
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

  // Helper function to calculate trend percentage
  const calculateTrend = (current, previous) => {
    if (!previous || previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const bookingsCount = bookings.length || 0;
  const cancelledNoShowsCount =
    bookings.filter((b) => b.status === "Cancelled" || b.status === "No-Show")
      .length || 0;

  const bookingsTrend = calculateTrend(bookingsCount, previousStats.bookings);
  const revenueTrend = calculateTrend(totalRevenue, previousStats.revenue);
  const cancelledTrend = calculateTrend(
    cancelledNoShowsCount,
    previousStats.cancelledNoShows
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

  // Today's range
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // Compute summary counts for services and staff for today
  const serviceCounts = {};
  const staffCounts = {};
  const staffCash = {};

  (bookings || []).forEach((b) => {
    try {
      const st = new Date(b.startTime || b.createdAt || 0);
      if (st >= todayStart && st <= todayEnd) {
        const svc = b.serviceName || b.service || b.title || null;
        if (svc) serviceCounts[svc] = (serviceCounts[svc] || 0) + 1;

        const staffKey =
          b.staffId ||
          b.staff ||
          b.staffName ||
          b.provider ||
          b.providerName ||
          null;
        if (staffKey) staffCounts[staffKey] = (staffCounts[staffKey] || 0) + 1;

        const amount = parseFloat(b.amount || b.price || b.total || 0) || 0;
        if (staffKey) staffCash[staffKey] = (staffCash[staffKey] || 0) + amount;
      }
    } catch (e) {}
  });

  return (
    <div
      className="admin-main-container"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="relative min-h-screen">
        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          adminUser={adminUser}
        />

        <main className="w-full flex-1 min-w-0 overflow-x-hidden">
          <div className="px-3 sm:px-3 md:px-3 lg:px-4 py-4 sm:py-4 md:py-4 lg:py-6 w-full max-w-full">
            {/* Mobile Header - Hamburger + Notification (md and below) */}
            <div className="md:hidden flex items-center justify-between mb-6 gap-3">
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded-lg card border border-gray-700 shadow-md transition-colors z-40 flex-shrink-0"
              >
                <svg
                  className="w-6 h-6 text-gray-700"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d={
                      mobileOpen
                        ? "M6 18L18 6M6 6l12 12"
                        : "M4 6h16M4 12h16M4 18h16"
                    }
                  ></path>
                </svg>
              </button>
              <div className="flex-1 min-w-0" />
              {/* Notification Bell for Mobile */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() => setMobileNotifOpen(!mobileNotifOpen)}
                  className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    ></path>
                  </svg>
                  {leaveRequests.filter((r) => r.status === "Pending").length >
                    0 && (
                    <span
                      className="absolute top-1 right-1 w-2 h-2"
                      style={{ background: "#732E9B", borderRadius: "9999px" }}
                    ></span>
                  )}
                </button>

                {mobileNotifOpen && (
                  <div
                    className="fixed inset-0 z-50 bg-black bg-opacity-50 md:hidden"
                    onClick={() => setMobileNotifOpen(false)}
                  />
                )}

                {mobileNotifOpen && (
                  <div className="fixed left-3 right-3 top-16 card rounded-lg shadow-2xl border border-gray-100 z-50 max-h-96 overflow-y-auto">
                    <div className="p-3 border-b border-gray-100 flex items-center justify-between sticky top-0 card">
                      <div className="text-sm font-semibold">
                        Leave Requests
                      </div>
                      <button
                        onClick={() => {
                          setMobileNotifOpen(false);
                          setShowLeavePage(true);
                        }}
                        className="text-xs"
                        style={{
                          color: "#732E9B",
                          textDecoration: "underline",
                        }}
                      >
                        View All
                      </button>
                    </div>
                    <div>
                      {leaveRequests && leaveRequests.length > 0 ? (
                        leaveRequests.map((r) => (
                          <div
                            key={r._id || r.id}
                            className="p-3 flex items-start gap-3 border-b last:border-b-0"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold text-gray-800 truncate">
                                {r.staffName || r.name || "Staff"}
                              </div>
                              <div className="text-xs text-gray-500">
                                {r.leaveDate
                                  ? new Date(r.leaveDate).toLocaleDateString()
                                  : r.requestedAt
                                  ? new Date(r.requestedAt).toLocaleDateString()
                                  : "—"}
                              </div>
                              <div className="text-xs text-gray-600 mt-1 truncate">
                                {(r.reason || "").slice(0, 80)}
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              {r.status === "Pending" ? (
                                <>
                                  <button
                                    onClick={() => {
                                      handleApproveLeave(r._id || r.id);
                                      setMobileNotifOpen(false);
                                    }}
                                    className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded hover:bg-green-200 transition"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => {
                                      setCardRejectId(r._id || r.id);
                                      setShowCardRejectModal(true);
                                      setMobileNotifOpen(false);
                                    }}
                                    className="px-2 py-1 text-xs rounded transition"
                                    style={{
                                      background: "#f3e8fa",
                                      color: "#732E9B",
                                    }}
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <span
                                  className={`px-2 py-1 text-xs rounded font-medium text-center ${
                                    r.status === "Approved"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {r.status}
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-gray-500 text-sm">
                          No leave requests
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* TopNav - Desktop & Mobile View */}
            <div className="card rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
              <TopNav
                adminUser={adminUser}
                onLogout={handleLogout}
                leaveRequests={leaveRequests}
                onViewAllLeave={() => setShowLeavePage(true)}
                onApproveLeave={handleApproveLeave}
                onRejectLeave={handleRejectLeave}
                onRequestRejectWithReason={(id) => {
                  setCardRejectId(id);
                  setShowCardRejectModal(true);
                }}
              />
            </div>

            {/* Main Grid: Two-column dashboard layout */}
            <div className="admin-grid mt-4 sm:mt-6 md:mt-6 lg:mt-8 xl:mt-10 w-full max-w-full">
              {/* Left Column: Primary Dashboard Content */}
              <div className="w-full min-w-0 flex flex-col gap-4 sm:gap-5 md:gap-6 card rounded-xl p-4 sm:p-5 md:p-6 shadow-sm border border-gray-100">
                {showLeavePage ? (
                  <div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-6">
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                        Leave Requests
                      </h2>
                      <button
                        onClick={() => setShowLeavePage(false)}
                        className="px-3 sm:px-4 py-2 text-xs sm:text-sm rounded-lg bg-red-100 text-red-700 hover:bg-red-200 font-semibold transition-colors whitespace-nowrap"
                      >
                        Back to Dashboard
                      </button>
                    </div>
                    <AdminLeaveRequests
                      leaveRequests={leaveRequests}
                      onApprove={handleApproveLeave}
                      onReject={handleRejectLeave}
                      loading={false}
                    />
                  </div>
                ) : (
                  <>
                    {/* Overview heading removed per dark-theme UI update */}

                    {/* Stat Cards at top of left column */}
                    <div className="stat-cards-section">
                      <StatCard
                        title="Appointments"
                        value={bookingsCount}
                        change={12}
                        bgImage="/appointment.jpg"
                      />
                      <StatCard
                        title="Revenue"
                        value={`$${totalRevenue.toLocaleString()}`}
                        change={18}
                        bgImage="/revenue.jpg"
                      />
                      <StatCard
                        title="Cancelled/No-Shows"
                        value={cancelledNoShowsCount}
                        change={-8}
                        bgImage="/canceled.jpg"
                      />
                    </div>

                    {/* Summary Section (small cards) */}
                    <div className="mt-3 sm:mt-4 md:mt-5 mb-1 sm:mb-1 md:mb-2">
                      <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                        Summary
                      </h2>
                    </div>
                    <div className="summary-section max-h-96 overflow-y-auto">
                      <div
                        className="rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-sm border border-purple-100 hover:shadow-md transition flex flex-col min-h-64 summary-card-scrollable"
                        style={{ backgroundColor: "#1B2535" }}
                      >
                        <h3 className="text-sm sm:text-base md:text-base lg:text-lg font-bold text-white mb-3 sm:mb-4 md:mb-5 pb-2 sm:pb-3 border-b border-purple-200 flex-shrink-0">
                          Services
                        </h3>
                        <div className="overflow-hidden scroll-custom flex-1 pr-2 summary-scroll-container">
                          <div className="space-y-2 sm:space-y-3 md:space-y-4">
                            {services.map((service, idx) => {
                              const name =
                                service.name || service.key || "Service";
                              const count = serviceCounts[name] || 0;
                              return (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between gap-2 sm:gap-3 pb-2"
                                >
                                  <div className="min-w-0">
                                    <div
                                      className="text-xs sm:text-sm font-semibold truncate"
                                      style={{ color: "var(--brand)" }}
                                    >
                                      {name}
                                    </div>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <div
                                      className="text-xs sm:text-sm font-bold"
                                      style={{ color: "var(--brand)" }}
                                    >
                                      {count}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div
                        className="rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-sm border border-purple-100 hover:shadow-md transition flex flex-col min-h-64 summary-card-scrollable"
                        style={{ backgroundColor: "#1B2535" }}
                      >
                        <h3 className="text-sm sm:text-base md:text-base lg:text-lg font-bold text-white mb-3 sm:mb-4 md:mb-5 pb-2 sm:pb-3 border-b border-purple-200 flex-shrink-0">
                          Staff
                        </h3>
                        <div className="overflow-hidden scroll-custom flex-1 pr-2 summary-scroll-container">
                          <div className="space-y-2 sm:space-y-3 md:space-y-4">
                            {staffUsers.map((staff, idx) => {
                              const key =
                                staff.staffId ||
                                staff.id ||
                                staff._id ||
                                staff.name;
                              const count =
                                staffCounts[key] ||
                                staffCounts[staff.name] ||
                                0;
                              return (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between gap-2 sm:gap-3 pb-2"
                                >
                                  <div className="min-w-0">
                                    <div
                                      className="text-xs sm:text-sm font-semibold truncate"
                                      style={{ color: "var(--brand)" }}
                                    >
                                      {staff.name || "Staff Member"}
                                    </div>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <div
                                      className="text-xs sm:text-sm font-bold"
                                      style={{ color: "var(--brand)" }}
                                    >
                                      {count}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div
                        className="rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-sm border border-purple-100 hover:shadow-md transition flex flex-col min-h-64 summary-card-scrollable"
                        style={{ backgroundColor: "#1B2535" }}
                      >
                        <h3 className="text-sm sm:text-base md:text-base lg:text-lg font-bold text-white mb-3 sm:mb-4 md:mb-5 pb-2 sm:pb-3 border-b border-purple-200 flex-shrink-0">
                          Cash
                        </h3>
                        <div className="space-y-2 sm:space-y-3 md:space-y-4 summary-scroll-container flex-1 overflow-hidden">
                          {(staffUsers || []).map((staff, idx) => {
                            const key =
                              staff.staffId ||
                              staff.id ||
                              staff._id ||
                              staff.name;
                            const cash =
                              staffCash[key] || staffCash[staff.name] || 0;
                            return (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-2 sm:gap-3 pb-2"
                              >
                                <div className="min-w-0">
                                  <div
                                    className="text-xs sm:text-sm font-semibold truncate"
                                    style={{ color: "var(--brand)" }}
                                  >
                                    {staff.name || "Staff"}
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div
                                    className="text-xs sm:text-sm font-bold"
                                    style={{ color: "var(--brand)" }}
                                  >
                                    ${cash.toFixed(2)}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Chart */}
                    <div className="mt-4 sm:mt-5 md:mt-6">
                      <LineChart data={monthlyTotals} bookings={bookings} />
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Appointments Panel (Sticky on larger screens) */}
              <aside className="admin-right w-full min-w-0 sticky top-0 md:top-0 max-h-screen overflow-y-auto">
                <UpcomingList bookings={bookings} />
              </aside>
            </div>
          </div>
        </main>
      </div>
      {/* Card Reject Modal */}
      {showCardRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card rounded-lg p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Reject Leave Request
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={cardRejectReason}
                  onChange={(e) => setCardRejectReason(e.target.value)}
                  placeholder="Explain why this leave request is rejected..."
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowCardRejectModal(false);
                    setCardRejectReason("");
                    setCardRejectId(null);
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  className="px-4 py-2 border border-gray-700 text-slate-200 rounded-lg bg-card transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!cardRejectReason.trim()) {
                      toast.push("Please provide a rejection reason", "error");
                      return;
                    }
                    handleRejectLeave(cardRejectId, cardRejectReason);
                    setShowCardRejectModal(false);
                    setCardRejectReason("");
                    setCardRejectId(null);
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Reject Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
