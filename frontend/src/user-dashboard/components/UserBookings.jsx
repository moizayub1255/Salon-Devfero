import React, { useState } from "react";
// import { useToast } from "../../../components/Toast";
// import { THEME } from "../../../config/theme";

const UserBookings = ({ bookings, services, onCancelBooking, loading }) => {
  const toast = useToast();
  const [cancelling, setCancelling] = useState({});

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
        toast.push("Booking cancelled successfully", "success");
        onCancelBooking?.(booking._id);
      } else {
        toast.push(data.message || "Failed to cancel booking", "error");
      }
    } catch (error) {
      console.error(error);
      toast.push("Failed to cancel booking", "error");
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
      <div className="user-card p-12 text-center">
        <div className="loading">Loading your bookings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="user-card">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-playfair font-bold mb-2">
              My Bookings
            </h2>
            <p className="text-gray-600">
              Manage your appointments and services
            </p>
          </div>
          <div className="text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-xl font-medium">
            {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="empty-state text-center py-20">
            <div className="text-6xl mb-6 opacity-25">📅</div>
            <h3 className="text-2xl font-playfair font-bold mb-3 text-gray-700">
              No bookings yet
            </h3>
            <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
              Your bookings will appear here once you schedule appointments with
              our team.
            </p>
            {/* Future: <Link to="/services" className="user-btn user-btn-primary">Book Now</Link> */}
          </div>
        ) : (
          <div className="user-bookings-grid">
            {bookings.map((booking) => {
              const serviceName = getServiceName(booking.serviceId);
              const hoursLeft = hoursUntilAppointment(
                booking.date,
                booking.timeSlot,
              );
              const showCancel = canCancel(booking);

              return (
                <div
                  key={booking._id}
                  className="user-card user-booking-card group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-6 border-b border-gray-100 last:border-b-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-600 rounded-2xl flex items-center justify-center shadow-md">
                            <span className="text-2xl">
                              {serviceName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-playfair text-xl font-bold text-gray-900 mb-1 truncate">
                            {serviceName}
                          </h4>
                          <div className="flex items-center gap-2 text-sm mb-1">
                            <span className="font-semibold text-gray-900">
                              {new Date(booking.date).toLocaleDateString(
                                "en-US",
                                {
                                  weekday: "short",
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )}
                            </span>
                            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                            <span className="font-semibold text-gray-900">
                              {booking.timeSlot}
                            </span>
                          </div>
                          {hoursLeft > 0 && hoursLeft < 24 && (
                            <p className="text-sm text-pink-600 font-medium bg-pink-50 px-3 py-1 rounded-full inline-flex items-center gap-1">
                              ⏰ {Math.ceil(hoursLeft)} hours remaining
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                      <span
                        className={`status-badge ${getStatusClass(booking.status)} px-4 py-2`}
                      >
                        {booking.status}
                      </span>
                      {showCancel && (
                        <button
                          onClick={() => handleCancel(booking)}
                          disabled={cancelling[booking._id]}
                          className="user-btn user-btn-secondary text-sm px-6 py-2.5 font-medium hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {cancelling[booking._id]
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Booking details */}
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                      <div>
                        <span className="text-gray-500 block mb-1">Staff</span>
                        <span className="font-semibold text-gray-900 block">
                          {booking.staffName || "Assigned Staff"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block mb-1">
                          Duration
                        </span>
                        <span className="font-semibold text-gray-900">
                          {booking.duration || "60"} min
                        </span>
                      </div>
                      {booking.price && (
                        <div>
                          <span className="text-gray-500 block mb-1">
                            Price
                          </span>
                          <span className="font-bold text-2xl text-pink-600">
                            ${booking.price}
                          </span>
                        </div>
                      )}
                      {booking.notes && (
                        <div className="md:col-span-2">
                          <span className="text-gray-500 block mb-1">
                            Notes
                          </span>
                          <span className="font-semibold text-gray-900 bg-gray-50 p-3 rounded-xl">
                            {booking.notes}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserBookings;
