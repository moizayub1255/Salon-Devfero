import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import UserSidebar from "./components/UserSidebar";
import UserTopNav from "./components/UserTopNav";

import EditProfileModal from "./components/EditProfileModal";
import UserDashboardContext from "./context/UserDashboardContext";

import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";
import "./styles/user-dashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const UserDashboard = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // State
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState(null);

  const location = useLocation();

  // Ensure default dashboard route has trailing slash for consistent matching
  useEffect(() => {
    if (location.pathname === "/user-dashboard") {
      navigate("/user-dashboard/");
    }
  }, [location.pathname, navigate]);

  // Load data on mount
  useEffect(() => {
    const init = async () => {
      const stored = localStorage.getItem("user");
      if (!stored) {
        toast.push("Please sign in to access your dashboard", "error");
        navigate("/signin");
        return;
      }

      const u = JSON.parse(stored);
      setUser(u);

      setLoading(true);
      try {
        // Load bookings
        const bookingsRes = await fetch(
          `${API_BASE}/bookings?userId=${encodeURIComponent(u.id)}`,
        );
        const bookingsData = await bookingsRes.json();
        if (bookingsData.success) {
          setBookings(bookingsData.data.bookings || []);
        } else {
          toast.push("Failed to load bookings", "error");
        }

        // Load services
        const servicesRes = await fetch(`${API_BASE}/services`);
        const servicesData = await servicesRes.json();
        if (servicesData.success && servicesData.data) {
          const svcData = servicesData.data.services;
          const normalizedServices = Array.isArray(svcData)
            ? svcData.map((s) => ({ key: s.key, name: s.name || s.key }))
            : Object.keys(svcData || {}).map((k) => ({
                key: k,
                name: svcData[k]?.name || k,
              }));
          setServices(normalizedServices);
        }
      } catch (error) {
        console.error("Load error:", error);
        toast.push("Failed to load dashboard data", "error");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [navigate, toast]);

  // Listen for user changes (logout, etc.)
  useEffect(() => {
    const handleUserChanged = () => {
      const stored = localStorage.getItem("user");
      if (!stored) {
        toast.push("Please sign in to access your dashboard", "error");
        // Force redirect to signin page
        setTimeout(() => {
          window.location.replace("/signin");
        }, 100);
      } else {
        // Update user state with latest data from localStorage
        const updatedUser = JSON.parse(stored);
        setUser(updatedUser);
      }
    };

    window.addEventListener("userChanged", handleUserChanged);
    return () => window.removeEventListener("userChanged", handleUserChanged);
  }, [toast]);

  // Additional check: redirect if user becomes unauthenticated
  useEffect(() => {
    const checkAuth = () => {
      const stored = localStorage.getItem("user");
      if (!stored && !loading) {
        window.location.replace("/signin");
      }
    };

    // Check immediately and on window focus
    checkAuth();
    window.addEventListener("focus", checkAuth);
    return () => window.removeEventListener("focus", checkAuth);
  }, [loading]);

  // Responsive sidebar
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Handle booking cancellation
  const handleCancelBooking = useCallback(
    async (bookingId) => {
      setCancellingBooking(bookingId);
      try {
        const res = await fetch(`${API_BASE}/bookings/${bookingId}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: "User requested cancellation" }),
        });
        const data = await res.json();
        if (data.success) {
          setBookings((prev) =>
            prev.map((b) =>
              b._id === bookingId ? { ...b, status: "Cancelled" } : b,
            ),
          );
          toast.push("Booking cancelled successfully", "success");
        } else {
          toast.push(data.message || "Failed to cancel", "error");
        }
      } catch {
        toast.push("Failed to cancel booking", "error");
      } finally {
        setCancellingBooking(null);
      }
    },
    [toast],
  );

  // Logout
  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("userChanged"));
      toast.push("Logged out successfully", "success");
      // Use window.location.replace for guaranteed redirect
      window.location.replace("/signin");
    } catch (error) {
      console.error("Logout error:", error);
      toast.push("Error logging out", "error");
    }
  };

  if (loading && !user) {
    return (
      <div className="user-dashboard-container flex items-center justify-center min-h-screen">
        <div className="text-center p-12">
          <div className="loading w-12 h-12 sm:w-16 sm:h-16 border-4 border-pink-200 border-t-pink-500 rounded-full mx-auto mb-6 animate-spin"></div>
          <p className="text-lg sm:text-xl text-gray-600">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard-container">
      {/* Sidebar */}
      <UserSidebar
        user={user}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        isMobile={isMobile}
      />

      {/* Mobile Sidebar Overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="user-sidebar-overlay active"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Top Navigation */}
      <UserTopNav
        title={
          location.pathname.endsWith("/profile")
            ? "Profile"
            : location.pathname.endsWith("/bookings")
              ? "My Bookings"
              : "Dashboard"
        }
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        user={user}
        isMobileOpen={sidebarOpen}
        isMobile={isMobile}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />

      {/* Main Content */}
      <UserDashboardContext.Provider
        value={{
          user,
          bookings,
          services,
          loading,
          cancellingBooking,
          handleCancelBooking,
          onEditProfile: () => setShowEditProfile(true),
        }}
      >
        <main className="user-main-content pt-[72px] sm:pt-[80px] md:ml-[260px]">
          <Outlet />
        </main>
      </UserDashboardContext.Provider>

      {/* Global Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={user}
      />
    </div>
  );
};

export default UserDashboard;
