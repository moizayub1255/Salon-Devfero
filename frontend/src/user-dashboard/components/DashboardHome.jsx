import React from "react";
import { Link } from "react-router-dom";
import { THEME } from "../../config/theme";
import { useUserDashboard } from "../context/UserDashboardContext";
import {
  HandIcon,
  CalendarIcon,
  TrendingUpIcon,
  StarIcon,
  PlusIcon,
} from "./Icons";

const DashboardHome = () => {
  const { user, bookings, services } = useUserDashboard();
  const upcomingCount = bookings.filter(
    (b) =>
      b.status !== "Cancelled" &&
      b.status !== "Completed" &&
      new Date(`${new Date(b.date).toDateString()} ${b.timeSlot}`) > new Date(),
  ).length;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="user-card pb-2">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="flex-1">
            <h1 className="text-4xl lg:text-5xl font-playfair font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4 leading-tight">
              Welcome back!
            </h1>
            <p className="text-xl text-gray-600 mb-6 max-w-2xl leading-relaxed">
              Manage your appointments, view booking history, and update your
              profile.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/services"
                className="user-btn user-btn-primary text-lg px-8 py-4 font-semibold shadow-lg"
              >
                Book New Service
              </Link>
              <button className="user-btn user-btn-secondary text-lg px-8 py-4 font-semibold">
                Quick Actions
              </button>
            </div>
          </div>
          <div className="flex-shrink-0">
            <div
              className="w-32 h-32 lg:w-40 lg:h-40 rounded-3xl flex items-center justify-center shadow-2xl mx-auto lg:mx-0"
              style={{
                backgroundImage: `linear-gradient(to bottom right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK}, ${THEME.ADMIN_BUTTON_COLOR})`,
              }}
            >
              <HandIcon size="5xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="user-stats-grid">
        <div className="user-card text-center p-10">
          <CalendarIcon size="4xl" />
          <h3 className="text-2xl font-bold mb-2">Upcoming</h3>
          <div
            className="text-4xl font-bold mb-2"
            style={{ color: THEME.PRIMARY }}
          >
            {upcomingCount}
          </div>
          <p className="text-gray-600 text-lg">
            {upcomingCount === 1 ? "appointment" : "appointments"}
          </p>
        </div>

        <div className="user-card text-center p-10">
          <TrendingUpIcon size="4xl" />
          <h3 className="text-2xl font-bold mb-2">Total Bookings</h3>
          <div className="text-4xl font-bold text-blue-600 mb-2">
            {bookings.length}
          </div>
          <p className="text-gray-600 text-lg">Lifetime services</p>
        </div>

        <div className="user-card text-center p-10">
          <StarIcon size="4xl" />
          <h3 className="text-2xl font-bold mb-2">Services Used</h3>
          <div className="text-4xl font-bold text-emerald-600 mb-2">
            {new Set(bookings.map((b) => b.serviceId)).size}
          </div>
          <p className="text-gray-600 text-lg">Unique services</p>
        </div>
      </div>

      {/* Quick Actions / Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="user-card p-8">
          <h3 className="text-2xl font-playfair font-bold mb-6 flex items-center gap-3">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/services"
              className="group flex items-center gap-4 p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-[var(--primary-light)] hover:shadow-lg transition-all"
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                style={{
                  backgroundImage: `linear-gradient(to bottom right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                }}
              >
                <PlusIcon />
              </div>
              <div>
                <h4 className="font-bold text-lg mb-1 text-gray-900 group-hover:text-[var(--primary)]">
                  Book Service
                </h4>
                <p className="text-gray-600">Schedule new appointment</p>
              </div>
            </Link>

            <button className="group flex items-center gap-4 p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-[var(--admin-button-color)] hover:shadow-lg transition-all cursor-pointer">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                style={{
                  backgroundImage: `linear-gradient(to bottom right, #10b981, #059669)`,
                }}
              >
                <StarIcon />
              </div>
              <div>
                <h4 className="font-bold text-lg mb-1 text-gray-900 group-hover:text-emerald-600">
                  My Favorites
                </h4>
                <p className="text-gray-600">View preferred services</p>
              </div>
            </button>
          </div>
        </div>

        <div className="user-card p-8">
          <h3 className="text-2xl font-playfair font-bold mb-6 flex items-center gap-3">
            Recent Activity
          </h3>
          <div className="space-y-4">
            {bookings.slice(0, 3).map((booking) => (
              <div
                key={booking._id}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl group hover:bg-white hover:shadow-sm transition-all"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-xl text-white">
                    {getServiceInitial(booking.serviceId)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">
                    {getServiceName(booking.serviceId, services)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(booking.date).toLocaleDateString()} •{" "}
                    {booking.timeSlot}
                  </p>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusClass(booking.status)}`}
                >
                  {booking.status}
                </span>
              </div>
            ))}
            {bookings.length === 0 && (
              <p className="text-center text-gray-500 py-12 text-lg">
                No recent activity
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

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

export default DashboardHome;
