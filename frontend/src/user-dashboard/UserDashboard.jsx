import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import UserSidebar from "./components/UserSidebar";
import UserTopNav from "./components/UserTopNav";
import UserBookings from "./components/UserBookings";
import EditProfileModal from "./components/EditProfileModal";
import DashboardHome from "./components/DashboardHome";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";
import "./styles/user-dashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const UserDashboard = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // State
  const [currentView, setCurrentView] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState(null);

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
      } catch (e) {
        toast.push("Failed to cancel booking", "error");
      } finally {
        setCancellingBooking(null);
      }
    },
    [toast],
  );

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("userChanged"));
    toast.push("Logged out successfully", "success");
    navigate("/signin");
  };

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <DashboardHome user={user} bookings={bookings} services={services} />
        );
      case "bookings":
        return (
          <UserBookings
            bookings={bookings}
            services={services}
            onCancelBooking={handleCancelBooking}
            loading={loading || cancellingBooking}
          />
        );
      case "profile":
        setShowEditProfile(true);
        return (
          <div className="user-card p-12 text-center">
            <div className="loading">Profile loading...</div>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading && !user) {
    return (
      <div className="user-dashboard-container flex items-center justify-center min-h-screen">
        <div className="text-center p-12">
          <div className="loading w-16 h-16 border-4 border-pink-200 border-t-pink-500 rounded-full mx-auto mb-6 animate-spin"></div>
          <p className="text-xl text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard-container">
      {/* Sidebar */}
      <UserSidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        user={user}
        onLogout={handleLogout}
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
          currentView === "dashboard"
            ? "Dashboard"
            : currentView === "bookings"
              ? "My Bookings"
              : "Profile"
        }
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        user={user}
        isMobileOpen={sidebarOpen}
        isMobile={isMobile}
      />

      {/* Main Content */}
      <main className="user-main-content">{renderContent()}</main>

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
