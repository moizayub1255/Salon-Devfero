import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";
import PaymentLink from "./components/PaymentLink";
import CardPayment from "./components/CardPayment";
import CashPayment from "./components/CashPayment";
import EditProfile from "../components/EditProfile";
import InventoryConsumptionModal from "./components/InventoryConsumptionModal";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

const WorkerDashboard = () => {
  const [staffBookings, setStaffBookings] = useState([]);
  const [walkInPayments, setWalkInPayments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showPaymentSection, setShowPaymentSection] = useState(true);
  const [showBookingsSection, setShowBookingsSection] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showLeaveRequest, setShowLeaveRequest] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventoryModalBooking, setInventoryModalBooking] = useState(null);
  const [consumingInventory, setConsumingInventory] = useState(false);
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
      token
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
          prev.map((r) => (r._id === data._id ? data : r))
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
        }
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
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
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
          Array.isArray(data.data.services) ? data.data.services : []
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
        localStorage.getItem("leaveRequests") || "[]"
      );
      const staffRequests = requests.filter((r) => r.staffId === staffId);
      setLeaveRequests(staffRequests);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitLeaveRequest = async (e) => {
    e.preventDefault();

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
          setShowLeaveRequest(false);
          toast.push("Leave request submitted successfully", "success");
          return;
        }
      } catch (e) {
        console.log("Backend not available, using localStorage");
      }

      // Fallback to localStorage
      const newLeaveRequest = {
        id: Date.now().toString(),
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
        localStorage.getItem("leaveRequests") || "[]"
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
      setShowLeaveRequest(false);
      toast.push("Leave request submitted successfully", "success");
    } catch (error) {
      console.error("Error submitting leave request:", error);
      toast.push("Error submitting leave request", "error");
    }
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
          token ? { Authorization: `Bearer ${token}` } : {}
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
          token ? { Authorization: `Bearer ${token}` } : {}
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
          errData.message || "Failed to record inventory consumption"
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
          token ? { Authorization: `Bearer ${token}` } : {}
        ),
        body: JSON.stringify({ status: "Completed" }),
      });

      if (bookingRes.ok) {
        toast.push(
          `Inventory recorded (${consumptionData.productName}: ${consumptionData.quantityUsed} ${consumptionData.productUnit}) and booking marked as completed`,
          "success"
        );
        loadBookings(currentUser.staffId || currentUser.id || currentUser._id);
      } else {
        const errData = await bookingRes.json();
        console.error("Booking update error:", errData);
        toast.push(
          `Inventory recorded but failed to update booking status: ${
            errData.message || "Unknown error"
          }`,
          "error"
        );
      }
    } catch (err) {
      console.error("Error in inventory consumption:", err);
      setShowInventoryModal(false);
      setInventoryModalBooking(null);
      toast.push(
        err.message || "Failed to record inventory consumption",
        "error"
      );
    } finally {
      setConsumingInventory(false);
    }
  };

  const getServiceName = (serviceId) => {
    const service = services.find(
      (s) => s.key === serviceId || s._id === serviceId
    );
    return service ? service.name : serviceId;
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Staff Dashboard
          </h1>
          {currentUser && (
            <p className="text-gray-600">
              Welcome, <span className="font-semibold">{currentUser.name}</span>
            </p>
          )}
        </div>
        <div className="flex justify-end mb-6">
          <button
            className="px-3 py-1 border rounded bg-white"
            onClick={() => setShowEditProfile((s) => !s)}
          >
            {showEditProfile ? "Close Edit" : "Edit Profile"}
          </button>
        </div>
        {showEditProfile && (
          <div className="mb-6 max-w-md">
            <EditProfile
              initialUser={JSON.parse(localStorage.getItem("user") || "null")}
            />
          </div>
        )}

        {/* Payment Section */}
        <div className="mb-12">
          <button
            onClick={() => setShowPaymentSection(!showPaymentSection)}
            className="flex items-center gap-2 mb-6 text-lg font-semibold text-gray-800 hover:text-gray-600"
          >
            <svg
              className={`w-5 h-5 transition-transform ${
                showPaymentSection ? "rotate-90" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            Payment Section
          </button>

          {showPaymentSection && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <PaymentLink />
              <CardPayment />
              <CashPayment />
            </div>
          )}
        </div>

        {/* Bookings Section */}
        <div className="mb-12">
          <button
            onClick={() => setShowBookingsSection(!showBookingsSection)}
            className="flex items-center gap-2 mb-6 text-lg font-semibold text-gray-800 hover:text-gray-600"
          >
            <svg
              className={`w-5 h-5 transition-transform ${
                showBookingsSection ? "rotate-90" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            My Bookings ({staffBookings.length})
          </button>

          {showBookingsSection && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {loading ? (
                <div className="p-6 text-center text-gray-500">
                  Loading bookings...
                </div>
              ) : staffBookings.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  No bookings assigned yet
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Client
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Service
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Date & Time
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {staffBookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-800">
                            {booking.name || booking.userName || "Guest"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-800">
                            {getServiceName(booking.serviceId)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(booking.date).toLocaleDateString()} —{" "}
                            {booking.timeSlot}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                booking.status === "Completed"
                                  ? "bg-green-100 text-green-800"
                                  : booking.status === "Cancelled"
                                  ? "bg-red-100 text-red-800"
                                  : booking.status === "In-Service"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <select
                              value={booking.status}
                              onChange={(e) =>
                                handleUpdateBookingStatus(
                                  booking._id,
                                  e.target.value
                                )
                              }
                              className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              {STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Leave Request Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">
              Leave Management
            </h3>
            <button
              onClick={() => setShowLeaveRequest(!showLeaveRequest)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            >
              {showLeaveRequest ? "Cancel" : "+ Request Leave"}
            </button>
          </div>

          {showLeaveRequest && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6 border-l-4 border-blue-500">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">
                Submit Leave Request
              </h4>
              <form onSubmit={handleSubmitLeaveRequest} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leave Date
                    </label>
                    <input
                      type="date"
                      value={leaveForm.leaveDate}
                      onChange={(e) =>
                        setLeaveForm({
                          ...leaveForm,
                          leaveDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Duration
                    </label>
                    <select
                      value={leaveForm.duration}
                      onChange={(e) =>
                        setLeaveForm({ ...leaveForm, duration: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="1">1 Day</option>
                      <option value="2">2 Days</option>
                      <option value="3">3 Days</option>
                      <option value="4">4 Days</option>
                      <option value="5">5 Days</option>
                      <option value="Half">Half Day</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leave Type
                    </label>
                    <select
                      value={leaveForm.leaveType}
                      onChange={(e) =>
                        setLeaveForm({
                          ...leaveForm,
                          leaveType: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Casual">Casual Leave</option>
                      <option value="Sick">Sick Leave</option>
                      <option value="Personal">Personal Leave</option>
                      <option value="Emergency">Emergency Leave</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={leaveForm.reason}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, reason: e.target.value })
                    }
                    placeholder="Provide a brief reason for your leave request..."
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLeaveRequest(false);
                      setLeaveForm({
                        leaveDate: "",
                        duration: "1",
                        leaveType: "Casual",
                        reason: "",
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Leave Status Display */}
          {leaveRequests.length > 0 && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h4 className="font-semibold text-gray-800">
                  Your Leave Requests ({leaveRequests.length})
                </h4>
              </div>
              <div className="space-y-4 p-6">
                {leaveRequests.map((request) => (
                  <div
                    key={request.id}
                    className={`p-4 border-l-4 rounded-lg ${
                      request.status === "Approved"
                        ? "border-green-500 bg-green-50"
                        : request.status === "Rejected"
                        ? "border-red-500 bg-red-50"
                        : "border-yellow-500 bg-yellow-50"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {new Date(request.leaveDate).toLocaleDateString(
                            "en-US",
                            {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}{" "}
                          - {request.duration} {request.leaveType}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {request.reason}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          request.status === "Approved"
                            ? "bg-green-200 text-green-800"
                            : request.status === "Rejected"
                            ? "bg-red-200 text-red-800"
                            : "bg-yellow-200 text-yellow-800"
                        }`}
                      >
                        {request.status}
                      </span>
                    </div>
                    {request.status === "Rejected" &&
                      request.rejectionReason && (
                        <p className="text-sm text-red-700 mt-2">
                          <span className="font-medium">Rejection Reason:</span>{" "}
                          {request.rejectionReason}
                        </p>
                      )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Walk-in Payments History */}
        {walkInPayments.length > 0 && (
          <div className="mb-12">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">
              Walk-in Payment History
            </h3>
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Client Name
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Service
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {walkInPayments.map((payment) => (
                      <tr key={payment._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                          {payment.clientName}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">
                          {payment.serviceTaken}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-green-600">
                          ${payment.amountReceived.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(payment.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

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
      </div>
    </Layout>
  );
};

export default WorkerDashboard;
