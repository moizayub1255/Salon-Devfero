import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import ManagerSidebar from "../manager-dashboard/components/ManagerSidebar";
import ManagerLeaveRequests from "../manager-dashboard/components/ManagerLeaveRequests";
import { THEME } from "../config/theme";
import "../manager-dashboard/styles/manager-dashboard.css";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const ManagerLeaveRequestsPage = () => {
  const navigate = useNavigate();
  const [managerUser, setManagerUser] = useState(null);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [cardRejectId, setCardRejectId] = useState(null);
  const [cardRejectReason, setCardRejectReason] = useState("");
  const [showCardRejectModal, setShowCardRejectModal] = useState(false);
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
              const user = data.user;
              setManagerUser(user);
              setProfileForm({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
              });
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
            setProfileForm({
              name: user.name || "",
              email: user.email || "",
              phone: user.phone || "",
            });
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
  }, [navigate, toast]);

  const loadLeaveRequests = async () => {
    try {
      setLoading(true);
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        console.warn("No token found");
        setLeaveRequests([]);
        setLoading(false);
        return;
      }

      const res = await fetch(`${USER_API_BASE}/leave-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setLeaveRequests(data.data?.requests || []);
      } else {
        console.warn("Failed to fetch leave requests");
        setLeaveRequests([]);
      }
    } catch (error) {
      console.error("Error loading leave requests:", error);
      setLeaveRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveLeave = async (leaveId) => {
    try {
      const token = localStorage.getItem("token");
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      const authToken = stored.token || token;

      if (!authToken) {
        toast.push("Authentication token missing", "error");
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
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({
              approvedBy: managerUser._id,
            }),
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
      const token = localStorage.getItem("token");
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      const authToken = stored.token || token;

      if (!authToken) {
        toast.push("Authentication token missing", "error");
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
              Authorization: `Bearer ${authToken}`,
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

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!managerUser?._id) {
      toast.push("Manager user not loaded", "error");
      return;
    }

    try {
      const storedUser = localStorage.getItem("user");
      const token = storedUser ? JSON.parse(storedUser).token : null;

      if (!token) {
        toast.push("Authentication token missing", "error");
        return;
      }

      const response = await fetch(
        `${USER_API_BASE}/users/${managerUser._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(profileForm),
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedUser = await response.json();
      const userToStore = updatedUser.data || updatedUser;
      setManagerUser(userToStore);

      // Update localStorage user
      const existingUser = JSON.parse(localStorage.getItem("user"));
      localStorage.setItem(
        "user",
        JSON.stringify({ ...existingUser, ...userToStore }),
      );

      setShowEditProfile(false);
      toast.push("Profile updated successfully", "success");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.push("Error updating profile", "error");
    }
  };

  return (
    <div className="manager-dashboard-container">
      <ManagerSidebar
        currentView="leave"
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        managerUser={managerUser}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />

      {/* Top Navigation Bar */}
      <div className="manager-topnav">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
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
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </button>
            <h1>Leave Requests</h1>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Logout
          </button>
        </div>
      </div>

      <div
        className={`manager-content ${
          sidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
        style={{ marginTop: "64px" }}
      >
        <ManagerLeaveRequests
          leaveRequests={leaveRequests}
          onApprove={handleApproveLeave}
          onReject={handleRejectLeave}
          loading={loading}
        />
      </div>

      {/* Profile Edit Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div
              className="p-6 rounded-t-lg text-white"
              style={{
                background: `linear-gradient(to right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
              }}
            >
              <h2 className="text-xl font-bold">Edit Profile</h2>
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                  style={{ boxShadow: `0 0 0 3px ${THEME.PRIMARY}33` }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                  style={{ boxShadow: `0 0 0 3px ${THEME.PRIMARY}33` }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                  style={{ boxShadow: `0 0 0 3px ${THEME.PRIMARY}33` }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="flex-1 px-4 py-2 text-white rounded-lg hover:opacity-90 transition"
                  style={{
                    background: `linear-gradient(to right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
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

export default ManagerLeaveRequestsPage;
