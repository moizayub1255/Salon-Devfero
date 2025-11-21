import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";
import PaymentLink from "./components/PaymentLink";
import CardPayment from "./components/CardPayment";
import CashPayment from "./components/CashPayment";
import EditProfile from "../components/EditProfile";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const WorkerDashboard = () => {
  const [staffBookings, setStaffBookings] = useState([]);
  const [walkInPayments, setWalkInPayments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showPaymentSection, setShowPaymentSection] = useState(true);
  const [showBookingsSection, setShowBookingsSection] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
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
  }, []);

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

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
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
      </div>
    </Layout>
  );
};

export default WorkerDashboard;
