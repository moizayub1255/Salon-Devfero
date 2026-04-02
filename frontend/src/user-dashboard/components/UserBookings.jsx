import React, { useState } from "react";
import { THEME } from "../../config/theme";
import { useUserDashboard } from "../context/UserDashboardContext";
import { CalendarIcon } from "./Icons";

const UserBookings = () => {
  const {
    bookings,
    services,
    handleCancelBooking,
    loading,
    cancellingBooking,
  } = useUserDashboard();
  const [cancelling, setCancelling] = useState({});
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");

  const getServiceName = (serviceId) => {
    return services.find((s) => s.key === serviceId)?.name || serviceId;
  };

  const getStatusClass = (status) => {
    const classes = {
      Confirmed: "status-confirmed",
      Pending: "status-pending",
      Cancelled: "status-cancelled",
      Completed: "status-completed",
    };
    return classes[status] || "";
  };

  const getStatusIcon = (status) => {
    const icons = {
      Confirmed: "✓",
      Pending: "⏳",
      Cancelled: "✕",
      Completed: "✔",
    };
    return icons[status] || "•";
  };

  const handleCancelClick = (booking) => {
    setSelectedBooking(booking);
    setCancellationReason("");
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    if (cancelling[selectedBooking._id]) return;

    setCancelling((prev) => ({ ...prev, [selectedBooking._id]: true }));

    try {
      const API_BASE =
        import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
      const res = await fetch(`${API_BASE}/bookings/${selectedBooking._id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: cancellationReason || "User requested cancellation",
        }),
      });

      const data = await res.json();
      if (data.success) {
        handleCancelBooking(selectedBooking._id);
        setShowCancelModal(false);
        setCancellationReason("");
        setSelectedBooking(null);
      } else {
        alert(data.message || "Failed to cancel booking");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to cancel booking");
    } finally {
      setCancelling((prev) => ({ ...prev, [selectedBooking._id]: false }));
    }
  };

  const handleCancel = async (booking) => {
    if (cancelling[booking._id]) return;

    if (!confirm("Are you sure you want to cancel this booking?")) return;

    setCancelling((prev) => ({ ...prev, [booking._id]: true }));

    try {
      const API_BASE =
        import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
      const res = await fetch(`${API_BASE}/bookings/${booking._id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "User requested cancellation" }),
      });

      const data = await res.json();
      if (data.success) {
        handleCancelBooking(booking._id);
      } else {
        alert(data.message || "Failed to cancel booking");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to cancel booking");
    } finally {
      setCancelling((prev) => ({ ...prev, [booking._id]: false }));
    }
  };

  const hoursUntilAppointment = (date, timeSlot) => {
    const appointment = new Date(
      `${new Date(date).toDateString()} ${timeSlot}`,
    );
    return (appointment.getTime() - Date.now()) / (1000 * 60 * 60);
  };

  const canCancel = (booking) => {
    return (
      booking.status !== "Cancelled" &&
      booking.status !== "Completed" &&
      hoursUntilAppointment(booking.date, booking.timeSlot) >= 3
    );
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="flex justify-center items-center space-x-3">
            <div className="w-5 h-5 border-2 border-gray-300 border-t-[var(--primary)] rounded-full animate-spin"></div>
            <span className="text-gray-600">Loading your bookings...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-500">Manage your appointments and services</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm text-center py-16 px-4">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarIcon size="xl" className="text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No bookings yet
          </h3>
          <p className="text-gray-500 max-w-md mx-auto">
            Your bookings will appear here once you schedule appointments with
            our team.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Stats Bar */}
          <div className="bg-white rounded-lg shadow-sm px-4 py-3 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Bookings</span>
              <span className="text-2xl font-bold text-gray-900">
                {bookings.length}
              </span>
            </div>
          </div>

          {/* Booking Cards */}
          {bookings.map((booking) => {
            const serviceName = getServiceName(booking.serviceId);
            const hoursLeft = hoursUntilAppointment(
              booking.date,
              booking.timeSlot,
            );
            const showCancel = canCancel(booking);
            const isUpcoming = hoursLeft > 0 && hoursLeft < 24;

            return (
              <div
                key={booking._id}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
              >
                <div className="p-4">
                  {/* Top Row - Service & Status */}
                  <div
                    className="flex items-start justify-between mb-3 p-3 rounded-lg"
                    style={{ backgroundColor: THEME.PRIMARY_DARK }}
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-white">
                        <span
                          className="text-lg font-semibold"
                          style={{ color: THEME.PRIMARY }}
                        >
                          {serviceName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          className="font-semibold text-white truncate"
                          style={{ color: "#ffffff" }}
                        >
                          {serviceName}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-200 mt-0.5">
                          <span>
                            {new Date(booking.date).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </span>
                          <span>•</span>
                          <span>{booking.timeSlot}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium`}
                        style={{
                          backgroundColor: "rgba(255,255,255,0.2)",
                          color: "white",
                        }}
                      >
                        <span>{getStatusIcon(booking.status)}</span>
                        <span>{booking.status}</span>
                      </span>
                      {showCancel && (
                        <button
                          onClick={() => handleCancelClick(booking)}
                          disabled={cancelling[booking._id]}
                          className="px-3 py-1 text-xs font-medium text-white hover:text-red-300 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {cancelling[booking._id] ? "..." : "Cancel"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-gray-400"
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
                      <span className="text-sm text-gray-600">
                        {booking.staffName || "Not assigned"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm text-gray-600">
                        {booking.duration || "60"} min
                      </span>
                    </div>
                    {booking.price && (
                      <div className="flex items-center gap-2">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span
                          className="text-sm font-semibold"
                          style={{ color: THEME.PRIMARY }}
                        >
                          ${booking.price}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Notes & Cancellation Reason */}
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                    {booking.notes && (
                      <p className="text-xs text-gray-500 line-clamp-2">
                        <span className="font-medium">Note:</span>{" "}
                        {booking.notes}
                      </p>
                    )}
                    {booking.status === "Cancelled" && (
                      <p className="text-xs text-gray-500 line-clamp-2">
                        <span className="font-medium">
                          Cancellation Reason:
                        </span>{" "}
                        {booking.cancellationReason || "No reason provided"}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Cancel Booking
                </h2>
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancellationReason("");
                    setSelectedBooking(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5">
              {/* Booking Info */}
              <div className="mb-5 p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Service:</span>{" "}
                  {getServiceName(selectedBooking.serviceId)}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Date & Time:</span>{" "}
                  {new Date(selectedBooking.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  at {selectedBooking.timeSlot}
                </p>
              </div>

              {/* Reason Input */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Cancellation{" "}
                  <span className="text-gray-400">(Optional)</span>
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Please tell us why you're cancelling..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                  rows="3"
                />
              </div>

              {/* Warning Message */}
              <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-xs text-red-700">
                  <span className="font-medium">Note:</span> This action cannot
                  be undone. Your appointment will be cancelled immediately.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancellationReason("");
                  setSelectedBooking(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Keep Booking
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={cancelling[selectedBooking._id]}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelling[selectedBooking._id]
                  ? "Cancelling..."
                  : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserBookings;
