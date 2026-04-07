import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";
import WorkerSidebar from "./components/WorkerSidebar";
import WorkerTopNav from "./components/WorkerTopNav";
import WorkerDashboardHome from "./components/WorkerDashboardHome";
import WorkerBookings from "./components/WorkerBookings";
import WorkerPayments from "./components/WorkerPayments";
import WorkerLeaveRequests from "./components/WorkerLeaveRequests";
import EditProfileModal from "./components/EditProfileModal";
import LeaveRequestModal from "./components/LeaveRequestModal";
import InventoryConsumptionModal from "./components/InventoryConsumptionModal";
import "../worker-dashboard/styles/worker-dashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

const WorkerDashboard = () => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState("dashboard");
  const [staffBookings, setStaffBookings] = useState([]);
  const [walkInPayments, setWalkInPayments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showLeaveRequestModal, setShowLeaveRequestModal] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventoryModalBooking, setInventoryModalBooking] = useState(null);
  const [consumingInventory, setConsumingInventory] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 1024;
    }
    return false;
  });
  const [leaveForm, setLeaveForm] = useState({
    leaveDate: "",
    duration: "1",
    leaveType: "Casual",
    reason: "",
  });
  const toast = useToast();

  const STATUSES = [
    "Pending",
    "Confirmed",
    "Checked-In",
    "In-Service",
    "Completed",
    "Cancelled",
    "No-Show",
  ];

  // Load user and check role
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      // Not logged in - redirect to signin
      window.location.href = "/signin";
      return;
    }

    const user = JSON.parse(stored);

    // Check if user is staff
    if (!user.role || user.role.toLowerCase() !== "staff") {
      // Not staff - redirect to home
      toast.push("Access denied. Staff only.", "error");
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      return;
    }

    setCurrentUser(user);
    const staffIdentifier = user.staffId || user.id || user._id || user.id;
    loadBookings(staffIdentifier);
    loadWalkInPayments(staffIdentifier);
    loadCatalog();
    loadLeaveRequests(user.id || user._id);
  }, []);

  // SSE subscription for leave updates (staff)
  useEffect(() => {
    if (!currentUser) return;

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
      console.warn("SSE error", err);
    };

    return () => {
      if (es) es.close();
    };
  }, [currentUser]);

  // Mobile detection and sidebar control
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    // Run immediately
    checkMobile();

    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close sidebar when clicking overlay on mobile
  const handleOverlayClick = () => {
    setSidebarOpen(false);
  };

  const loadBookings = async (staffId) => {
    try {
      setLoading(true);
      // Fetch bookings for this staff member
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      const res = await fetch(
        `${API_BASE}/bookings?staffId=${encodeURIComponent(staffId)}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );

      if (!res.ok) {
        // Try to read error body safely, otherwise show generic message
        let errMsg = "Failed to load bookings";
        try {
          const errBody = await res.json();
          errMsg = errBody.message || errBody.error || errMsg;
        } catch (e) {
          // ignore parse errors
        }
        toast.push(errMsg, "error");
        return;
      }

      const data = await res.json();

      if (data && data.success) {
        setStaffBookings((data.data && data.data.bookings) || []);
      } else {
        toast.push("Failed to load bookings", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to load bookings", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadWalkInPayments = async (staffId) => {
    try {
      // Fetch walk-in payments for this staff
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      const res = await fetch(
        `${API_BASE}/walk-in-payments/staff/${encodeURIComponent(staffId)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.success) {
        setWalkInPayments(data.data.payments || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadCatalog = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.success && data.data) {
        setServices(
          Array.isArray(data.data.services) ? data.data.services : [],
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadLeaveRequests = async (staffId) => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) return;

      // Try backend first
      try {
        const res = await fetch(`${USER_API_BASE}/leave-requests/my-requests`, {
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
      const staffRequests = requests.filter((r) => r.staffId === staffId);
      setLeaveRequests(staffRequests);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitLeaveRequest = async () => {
    if (!leaveForm.leaveDate || !leaveForm.reason.trim()) {
      toast.push("Please fill in all required fields", "error");
      return;
    }

    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      // Try backend first
      try {
        const res = await fetch(`${USER_API_BASE}/leave-requests`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            leaveDate: leaveForm.leaveDate,
            duration: leaveForm.duration,
            leaveType: leaveForm.leaveType,
            reason: leaveForm.reason,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          setLeaveRequests([...leaveRequests, data.data]);
          setLeaveForm({
            leaveDate: "",
            duration: "1",
            leaveType: "Casual",
            reason: "",
          });
          toast.push("Leave request submitted successfully", "success");
          return;
        }
      } catch (e) {
        console.log("Backend not available, using localStorage");
      }

      // Fallback to localStorage
      const newLeaveRequest = {
        _id: Date.now().toString(),
        staffId: currentUser._id || currentUser.id,
        staffName: currentUser.name,
        leaveDate: leaveForm.leaveDate,
        duration: leaveForm.duration,
        leaveType: leaveForm.leaveType,
        reason: leaveForm.reason,
        status: "Pending",
        requestedAt: new Date().toISOString(),
      };

      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]",
      );
      requests.push(newLeaveRequest);
      localStorage.setItem("leaveRequests", JSON.stringify(requests));

      setLeaveRequests([...leaveRequests, newLeaveRequest]);
      setLeaveForm({
        leaveDate: "",
        duration: "1",
        leaveType: "Casual",
        reason: "",
      });
      toast.push("Leave request submitted successfully", "success");
    } catch (error) {
      console.error("Error submitting leave request:", error);
      toast.push("Error submitting leave request", "error");
    }
  };

  const handleLeaveFormChange = (field, value) => {
    setLeaveForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      // If marking as completed, show inventory modal first
      if (newStatus === "Completed") {
        const booking = staffBookings.find((b) => b._id === bookingId);
        if (booking) {
          setInventoryModalBooking({ ...booking });
          setShowInventoryModal(true);
          return;
        }
      }

      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      const res = await fetch(`${API_BASE}/bookings/${bookingId}`, {
        method: "PUT",
        headers: Object.assign(
          { "Content-Type": "application/json" },
          token ? { Authorization: `Bearer ${token}` } : {},
        ),
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        let errMsg = "Failed to update booking";
        try {
          const errBody = await res.json();
          errMsg = errBody.message || errMsg;
        } catch (e) {}
        toast.push(errMsg, "error");
        return;
      }

      const data = await res.json();

      if (data && data.success) {
        toast.push("Booking status updated", "success");
        loadBookings(currentUser.staffId || currentUser.id || currentUser._id);
      } else {
        toast.push(data.message || "Failed to update booking", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to update booking", "error");
    }
  };

  const handleInventoryConsumption = async (consumptionData) => {
    try {
      setConsumingInventory(true);

      const stored = localStorage.getItem("user");
      const user = stored ? JSON.parse(stored) : null;
      const token = user?.token;

      if (!user) {
        toast.push("User information not found", "error");
        return;
      }

      // Store booking ID and name before clearing
      const bookingId = inventoryModalBooking._id;
      const bookingName =
        inventoryModalBooking.name || inventoryModalBooking.userName;

      // Call backend consume inventory endpoint
      const res = await fetch(`${INVENTORY_API_BASE}/salon-inventory/consume`, {
        method: "POST",
        headers: Object.assign(
          { "Content-Type": "application/json" },
          token ? { Authorization: `Bearer ${token}` } : {},
        ),
        body: JSON.stringify({
          appointmentId: bookingId,
          serviceId: inventoryModalBooking.serviceId,
          inventoryItemId: consumptionData.productId,
          quantityUsed: consumptionData.quantityUsed,
          updatedBy: user._id || user.id,
          updatedByRole: "STAFF",
          notes: `Service completed for ${bookingName}`,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(
          errData.message || "Failed to record inventory consumption",
        );
      }

      const data = await res.json();

      // Close modal
      setShowInventoryModal(false);
      setInventoryModalBooking(null);

      // Update the booking status directly to Completed
      const bookingRes = await fetch(`${API_BASE}/bookings/${bookingId}`, {
        method: "PUT",
        headers: Object.assign(
          { "Content-Type": "application/json" },
          token ? { Authorization: `Bearer ${token}` } : {},
        ),
        body: JSON.stringify({ status: "Completed" }),
      });

      if (bookingRes.ok) {
        toast.push(
          `Inventory recorded (${consumptionData.productName}: ${consumptionData.quantityUsed} ${consumptionData.productUnit}) and booking marked as completed`,
          "success",
        );
        loadBookings(currentUser.staffId || currentUser.id || currentUser._id);
      } else {
        const errData = await bookingRes.json();
        console.error("Booking update error:", errData);
        toast.push(
          `Inventory recorded but failed to update booking status: ${
            errData.message || "Unknown error"
          }`,
          "error",
        );
      }
    } catch (err) {
      console.error("Error in inventory consumption:", err);
      setShowInventoryModal(false);
      setInventoryModalBooking(null);
      toast.push(
        err.message || "Failed to record inventory consumption",
        "error",
      );
    } finally {
      setConsumingInventory(false);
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

  return (
    <div
      className="worker-dashboard-container"
      style={{
        backgroundColor: THEME.BG_PRIMARY,
      }}
    >
      {/* Sidebar */}
      <WorkerSidebar
        className={isMobile && sidebarOpen ? "sidebar-open" : ""}
        currentView={currentView}
        onTabChange={setCurrentView}
        staffUser={currentUser}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        isMobile={isMobile}
      />

      {/* Mobile Sidebar Overlay */}
      {isMobile && sidebarOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 99,
          }}
          onClick={handleOverlayClick}
        />
      )}

      {/* Top Nav */}
      <nav
        className="worker-topnav"
        style={{
          paddingLeft: isMobile ? "16px" : "260px",
        }}
      >
        <WorkerTopNav
          staffUser={currentUser}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          isMobileOpen={sidebarOpen}
          isMobile={isMobile}
          onLogout={handleLogout}
        />
      </nav>

      {/* Main Content */}
      <main
        className="worker-main-content"
        style={{
          marginLeft: isMobile ? "0" : "260px",
          marginTop: isMobile ? "56px" : "64px",
          backgroundColor: THEME.BG_PRIMARY,
          minHeight: isMobile ? "calc(100vh - 56px)" : "calc(100vh - 64px)",
          padding: isMobile ? "16px" : "24px",
          transition: "margin-left 0.3s ease",
        }}
      >
        <div className="worker-dashboard-content">
          {/* Content Views */}
          {currentView === "dashboard" && (
            <WorkerDashboardHome
              staffUser={currentUser}
              staffBookings={staffBookings}
              loading={loading}
              onUpdateStatus={handleUpdateBookingStatus}
              onOpenConsumption={(booking) => {
                setInventoryModalBooking(booking);
                setShowInventoryModal(true);
              }}
            />
          )}

          {currentView === "bookings" && (
            <WorkerBookings
              staffBookings={staffBookings}
              loading={loading}
              onUpdateStatus={handleUpdateBookingStatus}
              onOpenConsumption={(booking) => {
                setInventoryModalBooking(booking);
                setShowInventoryModal(true);
              }}
            />
          )}

          {currentView === "payments" && (
            <WorkerPayments
              walkInPayments={walkInPayments}
              loading={loading}
              currentUser={currentUser}
              onPaymentSuccess={() => {
                loadWalkInPayments(
                  currentUser.staffId || currentUser.id || currentUser._id,
                );
              }}
              services={services}
            />
          )}

          {currentView === "leaves" && (
            <WorkerLeaveRequests
              leaveRequests={leaveRequests}
              loading={loading}
              onOpenLeaveModal={() => setShowLeaveRequestModal(true)}
            />
          )}
        </div>
      </main>

      {/* Inventory Consumption Modal */}
      <InventoryConsumptionModal
        isOpen={showInventoryModal}
        onClose={() => {
          setShowInventoryModal(false);
          setInventoryModalBooking(null);
        }}
        onSubmit={handleInventoryConsumption}
        booking={inventoryModalBooking}
        isLoading={consumingInventory}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={currentUser}
      />

      {/* Leave Request Modal */}
      <LeaveRequestModal
        isOpen={showLeaveRequestModal}
        onClose={() => setShowLeaveRequestModal(false)}
        leaveForm={leaveForm}
        onLeaveFormChange={handleLeaveFormChange}
        onSubmit={() => {
          handleSubmitLeaveRequest();
          setShowLeaveRequestModal(false);
        }}
      />
    </div>
  );
};

export default WorkerDashboard;
