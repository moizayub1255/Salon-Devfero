import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/Toast";
import ManagerSidebar from "./components/ManagerSidebar";
import ManagerTopNav from "./components/ManagerTopNav";
import { THEME } from "../../config/theme";
import ManagerStaffManagement from "./components/ManagerStaffManagement";
import ManagerLeaveRequests from "./components/ManagerLeaveRequests";
import ManagerInventory from "./components/ManagerInventory";
import ManagerDashboardHome from "./components/ManagerDashboardHome";
import EditProfile from "../../components/EditProfile";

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
        } else {
          navigate("/signin");
        }
      }
    };

    verifyManagerRole();
  }, [navigate, toast]);

  // Load data only once when component mounts
  useEffect(() => {
    const loadAllData = async () => {
      if (managerUser) {
        try {
          await loadStaffMembers();
          await loadLeaveRequests();
        } catch (error) {
          console.error("Error loading data:", error);
        }
      }
    };

    loadAllData();
  }, []); // Run only once on mount

  const loadStaffMembers = useCallback(async () => {
    try {
      setLoading(true);
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        setStaffMembers([]);
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_BASE}/services`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        setStaffMembers([]);
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (data && data.success) {
        const staffData = data.data?.staff || [];

        let normalizedStaff = [];
        if (Array.isArray(staffData)) {
          normalizedStaff = staffData;
        } else if (typeof staffData === "object" && staffData !== null) {
          normalizedStaff = Object.keys(staffData).map((k) => {
            const staffObj = staffData[k];
            return {
              staffId: k,
              name: staffObj?.name || staffObj || `Staff ${k}`,
              ...(typeof staffObj === "object" ? staffObj : {}),
            };
          });
        }

        setStaffMembers(normalizedStaff);
      } else {
        setStaffMembers([]);
      }
    } catch (error) {
      console.error("Error loading staff members:", error);
      setStaffMembers([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE]);

  const loadLeaveRequests = useCallback(async () => {
    try {
      const stored = localStorage.getItem("user");
      const user = stored ? JSON.parse(stored) : null;
      const token = user?.token;

      if (!token) {
        setLeaveRequests([]);
        return;
      }

      const res = await fetch(`${USER_API_BASE}/leave-requests`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();

        // Handle multiple response formats
        let requests = [];
        if (data.data?.requests && Array.isArray(data.data.requests)) {
          requests = data.data.requests;
        } else if (Array.isArray(data.data)) {
          requests = data.data;
        } else if (Array.isArray(data.requests)) {
          requests = data.requests;
        } else if (Array.isArray(data)) {
          requests = data;
        }

        if (Array.isArray(requests)) {
          setLeaveRequests(requests);
        } else {
          setLeaveRequests([]);
        }
        return;
      }

      setLeaveRequests([]);
    } catch (error) {
      console.error("Error loading leave requests:", error);
      setLeaveRequests([]);
    }
  }, [USER_API_BASE]);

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
  }, [managerUser, USER_API_BASE]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("userChanged"));
    toast.push("Logged out successfully", "success");
    navigate("/signin");
  };

  const handleCloseProfile = () => {
    setShowEditProfile(false);
  };

  const renderContent = () => {
    // Ensure setCurrentView wrapper is always available
    const handleViewChange = (view) => {
      setCurrentView(view);
    };

    if (currentView === "dashboard")
      return (
        <ManagerDashboardHome
          managerUser={managerUser}
          staffMembers={staffMembers}
          leaveRequests={leaveRequests}
          onNavigate={handleViewChange}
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
    <div className="manager-dashboard-container bg-white min-h-screen">
      <ManagerSidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        managerUser={managerUser}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />

      <ManagerTopNav
        managerUser={managerUser}
        sidebarOpen={sidebarOpen}
        sidebarToggle={() => setSidebarOpen(!sidebarOpen)}
        onLogout={handleLogout}
      />

      <div
        className={`manager-content flex-1 transition-all duration-300 ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-16"
        } pt-20 lg:pt-24`}
      >
        {renderContent()}
      </div>

      {/* Professional Edit Profile Modal */}
      {showEditProfile && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in zoom-in duration-200"
            onClick={handleCloseProfile}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in zoom-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-gray-100 animate-in slide-in-from-bottom-4 duration-200">
              {/* Header */}
              <div
                className="p-6 pb-4 border-b border-gray-100"
                style={{ background: THEME.PRIMARY }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <svg
                      className="w-7 h-7"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    Edit Profile
                  </h2>
                  <button
                    onClick={handleCloseProfile}
                    className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200"
                    aria-label="Close"
                  >
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 pb-8">
                <EditProfile
                  initialUser={managerUser}
                  onClose={handleCloseProfile}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ManagerDashboard;
