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

      const res = await fetch(`${API_BASE}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        toast.push("Failed to load staff members", "error");
        setStaffMembers([]);
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (data && data.success && data.data) {
        const staffData = data.data.staff;
        const normalizedStaff = Array.isArray(staffData)
          ? staffData
          : Object.keys(staffData || {}).map((k) => ({
              staffId: k,
              ...(staffData[k] || {}),
            }));

        const staffOnly = (normalizedStaff || []).filter(
          (s) => (s.role || "Staff").toLowerCase() === "staff",
        );

        setStaffMembers(staffOnly);
      } else {
        setStaffMembers([]);
      }
    } catch (error) {
      console.error("Error loading staff members:", error);
      toast.push("Error loading staff members", "error");
      setStaffMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaveRequests = async () => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      if (!token) return;

      try {
        const res = await fetch(`${USER_API_BASE}/leave-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setLeaveRequests(data.data?.requests || []);
          return;
        }
      } catch {}

      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]",
      );
      setLeaveRequests(requests);
    } catch (error) {
      console.error("Error loading leave requests:", error);
    }
  };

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
    } catch {
      return;
    }

    es.addEventListener("leave-created", (ev) => {
      const data = JSON.parse(ev.data);
      setLeaveRequests((prev) => [data, ...prev]);
    });

    es.addEventListener("leave-updated", (ev) => {
      const data = JSON.parse(ev.data);
      setLeaveRequests((prev) =>
        prev.map((r) => (r._id === data._id ? data : r)),
      );
    });

    return () => es && es.close();
  }, [managerUser]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("userChanged"));
    toast.push("Logged out successfully", "success");
    navigate("/signin");
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!managerUser?._id)
      return toast.push("Manager user not loaded", "error");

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

      if (!response.ok) throw new Error();

      const updatedUser = await response.json();
      setManagerUser(updatedUser);
      localStorage.setItem("managerUser", JSON.stringify(updatedUser));
      setShowEditProfile(false);
      toast.push("Profile updated successfully", "success");
    } catch {
      toast.push("Error updating profile", "error");
    }
  };

  const renderContent = () => {
    if (currentView === "dashboard")
      return (
        <ManagerDashboardHome
          managerUser={managerUser}
          staffMembers={staffMembers}
          leaveRequests={leaveRequests}
          onNavigate={setCurrentView}
        />
      );

    if (currentView === "staff")
      return (
        <ManagerStaffManagement
          staffMembers={staffMembers}
          onRefresh={loadStaffMembers}
          loading={loading}
        />
      );

    if (currentView === "leave")
      return (
        <ManagerLeaveRequests leaveRequests={leaveRequests} loading={loading} />
      );

    if (currentView === "inventory") return <ManagerInventory />;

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
        className={`manager-content ${
          sidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
        style={{
          marginLeft: sidebarOpen ? "260px" : "0",
          transition: "margin-left 0.3s ease",
        }}
      >
        {renderContent()}
      </div>

      {showEditProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div
              className="p-6 rounded-t-lg"
              style={{ background: THEME.PRIMARY }}
            >
              <h2 className="text-xl font-bold text-white">Edit Profile</h2>
            </div>

            <form onSubmit={handleProfileUpdate} className="p-6 space-y-4">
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditProfile(false)}
                  className="flex-1 px-4 py-2 border rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg text-white"
                  style={{ background: THEME.PRIMARY }}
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
