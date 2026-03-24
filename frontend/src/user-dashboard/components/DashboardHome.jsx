import React from "react";
import { Link } from "react-router-dom";
import { THEME } from "../../config/theme";
import { useUserDashboard } from "../context/UserDashboardContext";
import { HandIcon, CalendarIcon, UserIcon, StarIcon, PlusIcon } from "./Icons";

const DashboardHome = () => {
  const { user, bookings, services } = useUserDashboard();
  const upcomingCount = bookings.filter(
    (b) =>
      b.status !== "Cancelled" &&
      b.status !== "Completed" &&
      new Date(`${new Date(b.date).toDateString()} ${b.timeSlot}`) > new Date(),
  ).length;

  const getServiceInitial = (serviceId) =>
    serviceId?.charAt(0)?.toUpperCase() || "?";

  const getServiceName = (serviceId, services) =>
    services?.find((s) => s.key === serviceId)?.name || serviceId || "Service";

  const getStatusClass = (status) => {
    const classes = {
      Confirmed: "status-confirmed",
      Pending: "status-pending",
      Cancelled: "status-cancelled",
      Completed: "status-completed",
    };
    return classes[status] || "";
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Section */}
      <div className="user-card pt-16 sm:pt-20 pb-6 sm:pb-8 mt-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 sm:gap-8">
          <div className="flex-1 order-2 lg:order-1">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-playfair font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 bg-clip-text text-transparent mb-4 leading-tight">
              Hey {user?.name?.split(" ")[0] || "there"}!
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-6 max-w-xl leading-relaxed">
              Your personal beauty dashboard is ready! Track appointments,
              discover new services, and manage your profile. Let's get started.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              <Link
                to="/booking"
                className="user-btn user-btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 font-semibold shadow-lg flex-1 sm:flex-none"
              >
                Book Now
              </Link>
              <Link
                to="/services"
                className="user-btn user-btn-secondary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 font-semibold flex-1 sm:flex-none"
              >
                Explore Services
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="user-stats-grid">
        <div className="user-card p-6 sm:p-8 lg:p-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <CalendarIcon size="lg" className="text-gray-800 shrink-0" />
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 hidden lg:block whitespace-nowrap">
                Upcoming
              </h3>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 lg:hidden">
                Upcoming
              </h3>
            </div>
          </div>
          <div
            className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2"
            style={{ color: THEME.PRIMARY }}
          >
            {upcomingCount}
          </div>
          <p className="text-gray-600 text-lg sm:text-xl">
            {upcomingCount === 1 ? "appointment waiting" : "appointments ready"}
          </p>
        </div>

        <div className="user-card p-6 sm:p-8 lg:p-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <UserIcon size="lg" className="text-gray-800 shrink-0" />
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 hidden lg:block whitespace-nowrap">
                Total Bookings
              </h3>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 lg:hidden">
                Total Bookings
              </h3>
            </div>
          </div>
          <div
            style={{ color: THEME.PRIMARY }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2"
          >
            {bookings.length}
          </div>
          <p className="text-gray-600 text-lg sm:text-xl">
            Happy visits completed
          </p>
        </div>

        <div className="user-card p-6 sm:p-8 lg:p-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <StarIcon size="lg" className="text-gray-800 shrink-0" />
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 hidden lg:block whitespace-nowrap">
                Services
              </h3>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 lg:hidden">
                Services
              </h3>
            </div>
          </div>
          <div
            style={{ color: THEME.PRIMARY }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2"
          >
            {new Set(bookings.map((b) => b.serviceId)).size}
          </div>
          <p className="text-gray-600 text-lg sm:text-xl">
            Different services tried
          </p>
        </div>
      </div>

      {/* Quick Actions / Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <div className="user-card p-6 sm:p-8">
          <h3 className="text-xl sm:text-2xl font-playfair font-bold mb-6 flex items-center gap-3">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/booking"
              className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 sm:p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-primary hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all flex-shrink-0 shadow-lg"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                }}
              >
                <PlusIcon size="lg" style={{ color: "white" }} />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h4 className="font-bold text-lg sm:text-xl mb-1 text-gray-900 group-hover:text-primary transition-colors">
                  Book Service
                </h4>
                <p className="text-gray-600 text-sm font-medium">
                  Book your next appointment
                </p>
              </div>
            </Link>

            <Link
              to="/services"
              className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 sm:p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-emerald-400 hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all flex-shrink-0 shadow-lg"
                style={{
                  backgroundImage: `linear-gradient(135deg, #10b981, #059669)`,
                }}
              >
                <StarIcon size="lg" style={{ color: "white" }} />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h4 className="font-bold text-lg sm:text-xl mb-1 text-gray-900 group-hover:text-emerald-600 transition-colors">
                  My Favorites
                </h4>
                <p className="text-gray-600 text-sm font-medium">
                  Your preferred services
                </p>
              </div>
            </Link>
          </div>
        </div>

        <div className="user-card p-6 sm:p-8">
          <h3 className="text-xl sm:text-2xl font-playfair font-bold mb-6 flex items-center gap-3">
            Recent Activity
          </h3>
          <div className="space-y-3 sm:space-y-4 max-h-80 overflow-y-auto">
            {bookings.slice(0, 5).map((booking) => (
              <div
                key={booking._id}
                className="flex items-start gap-3 sm:gap-4 p-4 bg-gradient-to-r from-gray-50 to-indigo-50/30 rounded-xl group hover:bg-white hover:shadow-md hover:border-primary/30 transition-all border"
              >
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-md"
                  style={{
                    backgroundImage: `linear-gradient(to bottom right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                  }}
                >
                  <span className="text-lg sm:text-xl text-white font-bold">
                    {getServiceInitial(booking.serviceId) || "S"}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm sm:text-base truncate">
                    {getServiceName(booking.serviceId, services)}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium">
                    {new Date(booking.date).toLocaleDateString()} at{" "}
                    {booking.timeSlot}
                  </p>
                </div>
                <span
                  className={`text-xs sm:text-sm px-2.5 sm:px-3 py-1 rounded-full font-semibold ${getStatusClass(booking.status)} whitespace-nowrap shadow-sm`}
                >
                  {booking.status}
                </span>
              </div>
            ))}
            {bookings.length === 0 && (
              <div className="text-center py-12 sm:py-16">
                <div className="w-16 h-16 mx-auto mb-4 text-gray-300">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 8v4l3 3m6 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <p className="text-lg sm:text-xl text-gray-500 font-medium mb-2">
                  No recent activity
                </p>
                <p className="text-sm text-gray-400">
                  Book your first service to get started
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
