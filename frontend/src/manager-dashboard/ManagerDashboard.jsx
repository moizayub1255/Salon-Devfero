import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import ManagerSidebar from "./components/ManagerSidebar";
import { THEME } from "../config/theme";
import ManagerStaffManagement from "./components/ManagerStaffManagement";
import ManagerLeaveRequests from "./components/ManagerLeaveRequests";
import ManagerInventory from "./components/ManagerInventory";
import ManagerDashboardHome from "./components/ManagerDashboardHome";

import "../manager-dashboard/styles/manager-dashboard.css";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState("dashboard");
  const [managerUser, setManagerUser] = useState(null);
  const [staffMembers, setStaffMembers] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const toast = useToast();

  // Load manager user info from localStorage
  useEffect(() => {
    const verifyManagerRole = async () => {
      try {
        const stored = localStorage.getItem("user");
        const user = stored ? JSON.parse(stored) : null;
        const token = user?.token;

        if (!token) {
          navigate("/signin");
          return;
        }

        const res = await fetch(`${USER_API_BASE}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          const userRole = data.user?.role || "";

          if (userRole.toLowerCase() === "manager") {
            const user = data.user;
            setManagerUser(user);
            setProfileForm({
              name: user.name || "",
              email: user.email || "",
              phone: user.phone || "",
            });
            loadStaffMembers();
            loadLeaveRequests();
          } else {
            toast.push("Access denied. Manager role required.", "error");
            navigate("/signin");
          }
        } else {
          navigate("/signin");
        }
      } catch (e) {
        console.error("Failed to verify manager role:", e);
        // Fallback to localStorage check
        const stored = localStorage.getItem("user");
        const user = stored ? JSON.parse(stored) : null;
        if (user && user.role && user.role.toLowerCase() === "manager") {
          setManagerUser(user);
          setProfileForm({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
          });
          loadStaffMembers();
          loadLeaveRequests();
        } else {
          navigate("/signin");
        }
      }
    };

    verifyManagerRole();
  }, [navigate]);

  const loadStaffMembers = async () => {
    try {
      setLoading(true);
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      // Try with capitalized role first (backend may expect exact value)
      let res = await fetch(`${USER_API_BASE}/users?role=Staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        // Try lowercase role param
        console.warn("users?role=Staff returned", res.status);
        res = await fetch(`${USER_API_BASE}/users?role=staff`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (res.ok) {
        const data = await res.json();
        // Support multiple response shapes: { users: [...] } or { data: { users: [...] } } or array
        const users =
          data.users ||
          (data.data && data.data.users) ||
          (Array.isArray(data) ? data : null);
        if (users) {
          setStaffMembers(users || []);
          console.debug("Loaded staff members", users.length);
        } else {
          // If backend returned something unexpected, attempt to fetch all users and filter client-side
          console.warn(
            "Unexpected users response shape, attempting fallback fetch all users",
            data,
          );
          const allRes = await fetch(`${USER_API_BASE}/users`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (allRes.ok) {
            const allData = await allRes.json();
            const allUsers =
              allData.users ||
              (allData.data && allData.data.users) ||
              (Array.isArray(allData) ? allData : []);
            const staffOnly = (allUsers || []).filter(
              (u) => (u.role || "").toLowerCase() === "staff",
            );
            setStaffMembers(staffOnly);
            console.debug(
              "Fallback loaded staff members from all users",
              staffOnly.length,
            );
          } else {
            toast.push("Failed to load staff members (fallback)", "error");
            console.error("Fallback all users fetch failed", allRes.status);
          }
        }
      } else {
        // final fallback: try to fetch all users and filter client-side
        console.warn(
          "users?role query not allowed or failed, trying fetch all users",
          res.status,
        );
        const allRes = await fetch(`${USER_API_BASE}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (allRes.ok) {
          const allData = await allRes.json();
          const allUsers =
            allData.users ||
            (allData.data && allData.data.users) ||
            (Array.isArray(allData) ? allData : []);
          const staffOnly = (allUsers || []).filter(
            (u) => (u.role || "").toLowerCase() === "staff",
          );
          setStaffMembers(staffOnly);
          console.debug(
            "Fallback loaded staff members from all users",
            staffOnly.length,
          );
        } else {
          toast.push("Failed to load staff members", "error");
          console.error("Failed fetching users", allRes && allRes.status);
        }
      }
    } catch (error) {
      console.error("Error loading staff members:", error);
      toast.push("Error loading staff members", "error");
    } finally {
      setLoading(false);
    }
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

  // Subscribe to server-sent events for live leave updates
  useEffect(() => {
    if (!managerUser) return;

    const stored = localStorage.getItem("user");
    const token = stored ? JSON.parse(stored).token : null;
    if (!token) return;

    const streamUrl = `${USER_API_BASE}/leave-requests/stream?token=${encodeURIComponent(
      token,
    )}`;
    let es;
    try {
      es = new EventSource(streamUrl);
    } catch (e) {
      console.warn("SSE not supported or failed to open", e);
      return;
    }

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

    es.onerror = (err) => {
      // Attempt simple reconnect logic handled by browser EventSource automatically
      console.warn("SSE error", err);
    };

    return () => {
      if (es) es.close();
    };
  }, [managerUser]);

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
            body: JSON.stringify({ approvedBy: managerUser._id }),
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
        r.id === leaveId
          ? {
              ...r,
              status: "Approved",
              approvedBy: managerUser._id,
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
              rejectedBy: managerUser._id,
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
        r.id === leaveId
          ? {
              ...r,
              status: "Rejected",
              rejectionReason: reason,
              rejectedBy: managerUser._id,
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

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!managerUser?._id) {
      toast.push("Manager user not loaded", "error");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/users/${managerUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedUser = await response.json();
      setManagerUser(updatedUser);
      localStorage.setItem("managerUser", JSON.stringify(updatedUser));
      setShowEditProfile(false);
      toast.push("Profile updated successfully", "success");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.push("Error updating profile", "error");
    }
  };

  const renderContent = () => {
    if (currentView === "dashboard") {
      return (
        <ManagerDashboardHome
          managerUser={managerUser}
          staffCount={staffMembers.length}
          pendingLeaveRequests={
            leaveRequests.filter((r) => r.status === "Pending").length
          }
          onNavigate={setCurrentView}
        />
      );
    }
    if (currentView === "staff") {
      return (
        <ManagerStaffManagement
          staffMembers={staffMembers}
          onRefresh={loadStaffMembers}
          loading={loading}
        />
      );
    }
    if (currentView === "leave") {
      return (
        <ManagerLeaveRequests
          leaveRequests={leaveRequests}
          onApprove={handleApproveLeave}
          onReject={handleRejectLeave}
          loading={loading}
        />
      );
    }
    if (currentView === "inventory") {
      return <ManagerInventory />;
    }
    return null;
  };

  return (
    <div className="manager-dashboard-container bg-white">
      <ManagerSidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        managerUser={managerUser}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />
      <div
        className={`manager-content ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
        style={{
          marginLeft: sidebarOpen ? "260px" : "0",
          transition: "margin-left 0.3s ease",
        }}
      >
        {renderContent()}
      </div>

      {/* Profile Edit Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div
              className="p-6 rounded-t-lg"
              style={{
                background: THEME.PRIMARY,
              }}
            >
              <h2 className="text-xl font-bold text-white">Edit Profile</h2>
            </div>
            <form onSubmit={handleProfileUpdate} className="p-6 space-y-4">
       >
              <h2 className="text-xl font-bold text-white">Edit Profile</h2>
            </div>={ space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={profileForm.name || ""}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{
                    "--tw-ring-color": THEME.PRIMARY,
                  }}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={profileForm.email || ""}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{
                    "--tw-ring-color": THEME.PRIMARY,
                  }}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={profileForm.phone || ""}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{
                    "--tw-ring-color": THEME.PRIMARY,
                  }}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditProfile(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg text-white hover:opacity-90 transition"
                  style={{
                    background: THEME.PRIMARY,
                  }}
                >
                  Update Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
