import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";
import AdminStats from "./adminComp/AdminStats";
import AdminServices from "./adminComp/AdminServices";
import AdminCustomers from "./adminComp/AdminCustomers";
import Sidebar from "./Sidebar";
import HeaderCard from "./adminComp/HeaderCard";
import EditProfileModal from "./components/EditProfileModal";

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
  const [showEditProfile, setShowEditProfile] = useState(false);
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
  const [summaryTimePeriod, setSummaryTimePeriod] = useState("today"); // New state for summary time period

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
          "error",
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
        },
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
        new Set(list.map((b) => b.userId).filter(Boolean)),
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
            },
          );

          // If unauthorized, surface a warning and stop attempting to map users
          if (ures.status === 401) {
            console.warn(
              "User service returned 401 when loading booking users",
            );
            toast.push(
              "Unauthorized when loading users. Please log in.",
              "error",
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
        }),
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
      }),
    );
  }, [usersById]);

  // Initialize previous stats on first load
  useEffect(() => {
    if (!statsLoaded && bookings.length > 0) {
      const cancelledNoShowsCount = bookings.filter(
        (b) => b.status === "Cancelled" || b.status === "No-Show",
      ).length;
      const revenueTotal = bookings.reduce(
        (s, b) => s + (parseFloat(b.amount || b.price || b.total || 0) || 0),
        0,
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
          (b) => b.status === "Cancelled" || b.status === "No-Show",
        ).length;
        setPreviousStats({
          bookings: bookings.length,
          revenue: bookings.reduce(
            (s, b) =>
              s + (parseFloat(b.amount || b.price || b.total || 0) || 0),
            0,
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
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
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
          token,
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
              prev.map((r) => (r._id === data._id ? data : r)),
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
          "error",
        );
        return;
      }
      // If assigning Staff role, prompt for unique staffId and create Staff in booking-service
      if (newRole === "Staff") {
        const userObj = users.find((u) => u._id === userId || u.id === userId);
        const defaultName = (userObj && (userObj.name || userObj.email)) || "";
        const staffId = window.prompt(
          `Provide a unique staff ID for ${defaultName} (e.g. STAFF001):`,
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
                u._id === userId ? { ...u, role: newRole } : u,
              ),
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
                e,
              );
            }
            toast.push(
              data.message || `Failed to update user role: ${res.statusText}`,
              "error",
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
          prevUsers.map((u) =>
            u._id === userId ? { ...u, role: newRole } : u,
          ),
        );
        setTimeout(() => loadUsers(), 500);
      } else {
        toast.push(
          data.message || `Failed to update user role: ${res.statusText}`,
          "error",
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
        localStorage.getItem("leaveRequests") || "[]",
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
          },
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
        localStorage.getItem("leaveRequests") || "[]",
      );
      const updated = requests.map((r) =>
        r.id === leaveId || r._id === leaveId
          ? {
              ...r,
              status: "Approved",
              approvedBy: adminUser?._id,
              approvedAt: new Date().toISOString(),
            }
          : r,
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
          },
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
        localStorage.getItem("leaveRequests") || "[]",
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
          : r,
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

  // Helper function to get date range based on selected period
  const getDateRange = (period) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    let startDate, endDate;

    if (period === "today") {
      startDate = new Date(now);
      endDate = new Date(now);
      endDate.setHours(23, 59, 59, 999);
    } else if (period === "monthly") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (period === "yearly") {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
      endDate.setHours(23, 59, 59, 999);
    }

    return { startDate, endDate };
  };

  // Helper function to calculate summary data based on time period
  const calculateSummaryData = (period) => {
    const { startDate, endDate } = getDateRange(period);

    // Create service lookup map by key
    const serviceMap = {};
    (services || []).forEach((s) => {
      const key = s.key || s.id || s._id;
      if (key) {
        serviceMap[key] = s;
      }
    });

    const serviceCounts = {};
    const serviceDurations = {}; // Track total duration in minutes
    const staffCounts = {};
    const staffCash = {};

    (bookings || []).forEach((b) => {
      try {
        const st = new Date(b.startTime || b.createdAt || 0);
        if (st >= startDate && st <= endDate) {
          // Try to match service by serviceId or service key
          let serviceKey = b.serviceId || b.service || null;
          let serviceName = b.serviceName || b.title || null;

          // If we have a serviceId, look up the service details
          if (serviceKey && serviceMap[serviceKey]) {
            const svc = serviceMap[serviceKey];
            serviceName = svc.name || svc.key || serviceName || "Service";
            const duration = parseInt(svc.duration || 0) || 0;

            if (!serviceCounts[serviceName]) {
              serviceCounts[serviceName] = 0;
              serviceDurations[serviceName] = 0;
            }
            serviceCounts[serviceName]++;
            serviceDurations[serviceName] += duration;
          } else if (serviceName) {
            // Fallback: use serviceName directly
            if (!serviceCounts[serviceName]) {
              serviceCounts[serviceName] = 0;
              serviceDurations[serviceName] = 0;
            }
            serviceCounts[serviceName]++;
            // Try to find duration from services array
            const matchedService = services.find(
              (s) => s.name === serviceName || s.title === serviceName,
            );
            if (matchedService) {
              const duration = parseInt(matchedService.duration || 0) || 0;
              serviceDurations[serviceName] += duration;
            }
          }

          // Staff tracking
          const staffKey =
            b.staffId ||
            b.staff ||
            b.staffName ||
            b.provider ||
            b.providerName ||
            null;
          if (staffKey)
            staffCounts[staffKey] = (staffCounts[staffKey] || 0) + 1;

          const amount = parseFloat(b.amount || b.price || b.total || 0) || 0;
          if (staffKey)
            staffCash[staffKey] = (staffCash[staffKey] || 0) + amount;
        }
      } catch (e) {}
    });

    return { serviceCounts, serviceDurations, staffCounts, staffCash };
  };

  const totalRevenue = bookings.reduce(
    (s, b) => s + (parseFloat(b.amount || b.price || b.total || 0) || 0),
    0,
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
    previousStats.cancelledNoShows,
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

  // Get summary data based on selected time period
  const { serviceCounts, serviceDurations, staffCounts, staffCash } =
    calculateSummaryData(summaryTimePeriod);

  return (
    <div
      className="admin-main-container bg-white"
      // style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="relative flex flex-col h-screen">
        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          adminUser={adminUser}
          onEditProfile={() => setShowEditProfile(true)}
        />

        {/* TopNav - Desktop & Mobile View (Fixed at top) */}
        <TopNav
          adminUser={adminUser}
          mobileMenuOpen={mobileOpen}
          setMobileMenuOpen={setMobileOpen}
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

        <main className="w-full flex-1 min-w-0 overflow-x-hidden overflow-y-hidden h-full">
          {/* Main Grid: Two-column dashboard layout with independent scrolling */}
          <div className="admin-grid w-full max-w-full h-full">
            {/* Left Column: Primary Dashboard Content - Scrollable */}
            <div
              className="min-w-0 flex flex-col gap-4 sm:gap-5 md:gap-6"
              style={{ flex: "0 0 65%", minHeight: 0, overflowY: "auto" }}
            >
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
                  <div className="mt-3 sm:mt-4 md:mt-5 mb-1 sm:mb-1 md:mb-2 flex items-center justify-between gap-4">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                      Summary
                    </h2>
                    {/* Time Period Dropdown */}
                    <select
                      value={summaryTimePeriod}
                      onChange={(e) => setSummaryTimePeriod(e.target.value)}
                      className="px-3 sm:px-4 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg bg-white text-gray-900 font-medium hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all"
                      style={{
                        borderColor: "#d1d5db",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                      }}
                    >
                      <option value="today">Today</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                  <div className="summary-section">
                    <div
                      className="rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col min-h-64 summary-card-scrollable"
                      style={{
                        backgroundColor: "#ffffff",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                      }}
                    >
                      <h3
                        className="text-sm sm:text-base md:text-base lg:text-lg font-bold text-gray-900 mb-3 sm:mb-4 md:mb-5 pb-2 sm:pb-3 flex-shrink-0"
                        style={{
                          borderBottomColor: "#E5E7EB",
                          borderBottomWidth: "1px",
                        }}
                      >
                        Services
                      </h3>
                      <div className="overflow-hidden scroll-custom flex-1 pr-2 summary-scroll-container">
                        <div className="space-y-2 sm:space-y-3 md:space-y-4">
                          {services.map((service, idx) => {
                            const name =
                              service.name || service.key || "Service";
                            const count = serviceCounts[name] || 0;
                            const duration = serviceDurations[name] || 0;
                            return (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-2 sm:gap-3 pb-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-semibold truncate text-gray-900">
                                    {name}
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div className="text-xs sm:text-sm font-bold text-gray-900">
                                    {count}
                                    {/* {duration > 0 && (
                                      <span className="text-xs text-gray-600 ml-1">
                                        • {duration}m
                                      </span>
                                    )} */}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div
                      className="rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col min-h-64 summary-card-scrollable"
                      style={{
                        backgroundColor: "#ffffff",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                      }}
                    >
                      <h3
                        className="text-sm sm:text-base md:text-base lg:text-lg font-bold text-gray-900 mb-3 sm:mb-4 md:mb-5 pb-2 sm:pb-3 flex-shrink-0"
                        style={{
                          borderBottomColor: "#E5E7EB",
                          borderBottomWidth: "1px",
                        }}
                      >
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
                              staffCounts[key] || staffCounts[staff.name] || 0;
                            return (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-2 sm:gap-3 pb-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-semibold truncate text-gray-900">
                                    {staff.name || "Staff Member"}
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div className="text-xs sm:text-sm font-bold text-gray-900">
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
                      className="rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col min-h-64 summary-card-scrollable"
                      style={{
                        backgroundColor: "#ffffff",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                      }}
                    >
                      <h3
                        className="text-sm sm:text-base md:text-base lg:text-lg font-bold text-gray-900 mb-3 sm:mb-4 md:mb-5 pb-2 sm:pb-3 flex-shrink-0"
                        style={{
                          borderBottomColor: "#E5E7EB",
                          borderBottomWidth: "1px",
                        }}
                      >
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
                                <div className="text-xs sm:text-sm font-semibold truncate text-gray-900">
                                  {staff.name || "Staff"}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-xs sm:text-sm font-bold text-gray-900">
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
            <aside className="admin-right w-full min-w-0">
              <UpcomingList bookings={bookings} />
            </aside>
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
                  // className="px-4 py-2 border border-gray-700 text-slate-200 rounded-lg bg-card transition-colors font-medium"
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

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={adminUser}
      />
    </div>
  );
};
export default AdminDashboard;
