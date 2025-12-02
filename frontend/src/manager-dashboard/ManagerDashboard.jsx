import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import ManagerSidebar from "./components/ManagerSidebar";
import ManagerStaffManagement from "./components/ManagerStaffManagement";
import ManagerLeaveRequests from "./components/ManagerLeaveRequests";
import ManagerInventory from "./components/ManagerInventory";
import ManagerDashboardHome from "./components/ManagerDashboardHome";
// import "../styles/manager-dashboard.css";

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
  const toast = useToast();

  // Load manager user info from localStorage
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) {
        navigate("/signin");
        return;
      }

      // Verify with backend to ensure role is current
      const verifyManagerRole = async () => {
        try {
          const token = user.token;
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
              setManagerUser(data.user);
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
          if (user && user.role && user.role.toLowerCase() === "manager") {
            setManagerUser(user);
            loadStaffMembers();
            loadLeaveRequests();
          } else {
            navigate("/signin");
          }
        }
      };

      verifyManagerRole();
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
      navigate("/signin");
    }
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

      const res = await fetch(`${USER_API_BASE}/users?role=Staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setStaffMembers(data.users || []);
      } else {
        toast.push("Failed to load staff members", "error");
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
        localStorage.getItem("leaveRequests") || "[]"
      );
      setLeaveRequests(requests);
    } catch (error) {
      console.error("Error loading leave requests:", error);
    }
  };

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
              approvedBy: managerUser._id,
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
              rejectedBy: managerUser._id,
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
              rejectedBy: managerUser._id,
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

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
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
      case "staff":
        return (
          <ManagerStaffManagement
            staffMembers={staffMembers}
            onRefresh={loadStaffMembers}
            loading={loading}
          />
        );
      case "leave":
        return (
          <ManagerLeaveRequests
            leaveRequests={leaveRequests}
            onApprove={handleApproveLeave}
            onReject={handleRejectLeave}
            loading={loading}
          />
        );
      case "inventory":
        return <ManagerInventory />;
      default:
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
  };

  return (
    <div className="manager-dashboard-container">
      <ManagerSidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        managerUser={managerUser}
        onLogout={handleLogout}
      />
      <div
        className={`manager-content ${
          sidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        {renderContent()}
      </div>
    </div>
  );
};

export default ManagerDashboard;
