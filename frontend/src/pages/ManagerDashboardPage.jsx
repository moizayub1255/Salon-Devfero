import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import ManagerSidebar from "../manager-dashboard/components/ManagerSidebar";
import ManagerDashboardHome from "../manager-dashboard/components/ManagerDashboardHome";
import { THEME } from "../config/theme";
import "../manager-dashboard/styles/manager-dashboard.css";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const ManagerDashboardPage = () => {
  const navigate = useNavigate();
  const [managerUser, setManagerUser] = useState(null);
  const [staffMembers, setStaffMembers] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [currentView, setCurrentView] = useState("dashboard");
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
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
      navigate("/signin");
    }
  }, [navigate, toast]);

  const loadStaffMembers = async () => {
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
  };

  const loadLeaveRequests = async () => {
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
        currentView="dashboard"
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
            <h1>Manager Dashboard</h1>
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
        <ManagerDashboardHome
          managerUser={managerUser}
          staffMembers={staffMembers}
          leaveRequests={leaveRequests}
          onNavigate={(view) => {
            // Navigate to different routes based on view
            if (view === "staff") {
              navigate("/manager/staff");
            } else if (view === "leave") {
              navigate("/manager/leave");
            } else if (view === "inventory") {
              navigate("/manager/inventory");
            }
          }}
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
                  style={{ focusRingColor: THEME.PRIMARY }}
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
                  style={{ focusRingColor: THEME.PRIMARY }}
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
                  style={{ focusRingColor: THEME.PRIMARY }}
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

export default ManagerDashboardPage;
