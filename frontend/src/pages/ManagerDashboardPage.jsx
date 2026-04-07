import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import UserDropdown from "../components/UserDropdown";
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
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);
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
              setPhotoPreview(
                user.profileImage
                  ? /^https?:\/\//i.test(user.profileImage) ||
                    user.profileImage.startsWith("/")
                    ? user.profileImage
                    : `/${user.profileImage}`
                  : null,
              );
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
            setPhotoPreview(
              user.profileImage
                ? /^https?:\/\//i.test(user.profileImage) ||
                  user.profileImage.startsWith("/")
                  ? user.profileImage
                  : `/${user.profileImage}`
                : null,
            );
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

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.push("Please select a valid image file", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.push("Image size must be less than 5MB", "error");
      return;
    }

    setProfilePhoto(file);
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      setPhotoPreview(loadEvent.target?.result || null);
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoRemove = () => {
    setProfilePhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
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

      if (profilePhoto && profilePhoto.size > 5 * 1024 * 1024) {
        toast.push("Profile photo must be under 5MB", "error");
        return;
      }

      setUploadingPhoto(true);

      const formData = new FormData();
      formData.append("name", profileForm.name || "");
      formData.append("email", profileForm.email || "");
      formData.append("phone", profileForm.phone || "");
      if (profilePhoto) {
        formData.append("profileImage", profilePhoto);
      }

      const response = await fetch(
        `${USER_API_BASE}/users/${managerUser._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedUser = await response.json();
      const userToStore = updatedUser.data || updatedUser;
      setManagerUser(userToStore);
      if (userToStore.profileImage) {
        setPhotoPreview(
          /^https?:\/\//i.test(userToStore.profileImage) ||
            userToStore.profileImage.startsWith("/")
            ? userToStore.profileImage
            : `/${userToStore.profileImage}`,
        );
      }

      // Update localStorage user
      const existingUser = JSON.parse(localStorage.getItem("user"));
      localStorage.setItem(
        "user",
        JSON.stringify({ ...existingUser, ...userToStore }),
      );

      setShowEditProfile(false);
      setProfilePhoto(null);
      toast.push("Profile updated successfully", "success");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.push("Error updating profile", "error");
    } finally {
      setUploadingPhoto(false);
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
            <div>
              <h1 className="text-lg font-semibold text-[#1F2937]">
                Manager Dashboard
              </h1>
              <p className="text-sm text-gray-500">Welcome back</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <UserDropdown user={managerUser} onLogout={handleLogout} />
          </div>
        </div>
      </div>

      <div
        className={`manager-content flex-1 transition-all duration-300 ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-16"
        } pt-20 lg:pt-24`}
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
                  Profile Photo (optional)
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Profile preview"
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                        <svg
                          className="w-10 h-10 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                      disabled={uploadingPhoto}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                    >
                      {uploadingPhoto ? "Uploading..." : "Choose Photo"}
                    </button>
                    {photoPreview && (
                      <button
                        type="button"
                        onClick={handlePhotoRemove}
                        disabled={uploadingPhoto}
                        className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition"
                      >
                        Remove
                      </button>
                    )}
                    <p className="text-xs text-gray-500">
                      Max 5MB. JPG, PNG, GIF
                    </p>
                  </div>
                </div>
              </div>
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
