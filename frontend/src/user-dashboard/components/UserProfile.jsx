import React from "react";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserDashboardContext from "../context/UserDashboardContext";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const UserProfile = () => {
  const navigate = useNavigate();
  const context = useContext(UserDashboardContext);
  const { user, onEditProfile } = context;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  const handleBookAppointment = () => {
    navigate("/booking");
  };

  const handleViewBookings = () => {
    navigate("/user-dashboard/bookings");
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header Section - Avatar and Info in One Row */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-12">
        <div className="flex items-center gap-6">
          {/* Avatar */}
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-2xl flex items-center justify-center shadow-lg border-4 border-white flex-shrink-0"
            style={{
              backgroundColor: THEME.SECONDARY,
              color: THEME.PRIMARY,
            }}
          >
            <span className="font-bold text-2xl sm:text-3xl lg:text-4xl">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          </div>

          {/* User Info */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
                  {user.name || "Customer"}
                </h1>
                <p className="text-base sm:text-lg text-gray-500 mt-1">
                  Welcome back!
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onEditProfile}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 shadow-md hover:shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${THEME.PRIMARY} 0%, ${THEME.PRIMARY_DARK} 100%)`,
                    color: "white",
                  }}
                >
                  Edit Profile
                </button>
                <button
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 border-2 hover:shadow-md"
                  style={{
                    borderColor: THEME.PRIMARY,
                    color: THEME.PRIMARY,
                  }}
                >
                  Download Reports
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-12">
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 mx-auto"
            style={{ backgroundColor: `${THEME.SECONDARY}20` }}
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ color: THEME.SECONDARY }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 text-center">
            Contact Information
          </h3>
          <div className="space-y-3 text-sm sm:text-base">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.27 7.27c.883.883 2.317.883 3.2 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-900 truncate">
                  {user.email || "No email"}
                </p>
                <p className="text-xs sm:text-sm text-gray-500">Email</p>
              </div>
            </div>
            {(user.phone || user.phoneNumber) && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900 truncate">
                    {user.phone || user.phoneNumber}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500">Phone</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 mx-auto"
            style={{ backgroundColor: `${THEME.SECONDARY}20` }}
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ color: THEME.SECONDARY }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 text-center">
            Account Status
          </h3>
          <div className="text-center">
            <p
              className="text-2xl sm:text-3xl font-bold mb-2"
              style={{ color: THEME.SECONDARY }}
            >
              Active
            </p>
            <p className="text-sm sm:text-base text-gray-500">
              Your account is verified and active
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 mx-auto"
            style={{ backgroundColor: `${THEME.SECONDARY}20` }}
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ color: THEME.SECONDARY }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 text-center">
            Recent Activity
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 bg-gray-50 rounded-lg">
              <span>Profile viewed</span>
              <span className="font-semibold" style={{ color: THEME.PRIMARY }}>
                2h ago
              </span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 bg-gray-50 rounded-lg">
              <span>Booking confirmed</span>
              <span
                className="font-semibold"
                style={{ color: THEME.SECONDARY }}
              >
                1 day ago
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Actions */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl shadow-lg">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Upcoming Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div
            onClick={handleBookAppointment}
            className="group flex items-center gap-3 sm:gap-4 p-5 sm:p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:shadow-lg transition-all cursor-pointer"
          >
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all flex-shrink-0"
              style={{ backgroundColor: `${THEME.PRIMARY}10` }}
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{ color: THEME.PRIMARY }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">
                Book Appointment
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Schedule your next service
              </p>
            </div>
          </div>
          <div
            onClick={handleViewBookings}
            className="group flex items-center gap-3 sm:gap-4 p-5 sm:p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:shadow-lg transition-all cursor-pointer"
          >
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all flex-shrink-0"
              style={{ backgroundColor: `${THEME.PRIMARY}10` }}
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{ color: THEME.PRIMARY }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">
                View Bookings
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Check your appointment history
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
