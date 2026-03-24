import React from "react";
import { useContext } from "react";
import UserDashboardContext from "../context/UserDashboardContext";
import { useToast } from "../../components/Toast";

const UserProfile = () => {
  const context = useContext(UserDashboardContext);
  const { user, onEditProfile } = context;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="text-center mb-8 sm:mb-12">
        <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 rounded-3xl flex items-center justify-center shadow-2xl mx-auto lg:mx-0 border-4 border-white bg-gradient-to-br from-primary to-primary-dark text-white font-bold text-xl sm:text-2xl lg:text-3xl mb-4 sm:mb-6">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
          {user.name || "Customer"}
        </h1>
        <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8">
          Welcome back!
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <button
            onClick={onEditProfile}
            className="bg-gradient-to-r from-primary to-primary-dark text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-semibold text-base sm:text-lg"
          >
            Edit Profile
          </button>
          <button className="border-2 border-gray-200 px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl shadow-sm hover:shadow-md hover:border-primary transition-all duration-200 font-semibold text-base sm:text-lg">
            Download Reports
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
          <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 mx-auto">
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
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
          <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 mx-auto">
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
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
            <p className="text-2xl sm:text-3xl font-bold text-emerald-600 mb-2">
              Active
            </p>
            <p className="text-sm sm:text-base text-gray-500">
              Your account is verified and active
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
          <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 mx-auto">
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3.682 6.253m13.36 0c.564.236 1.687.658 1.818 1.253m0 0c.236.564.658 1.687 1.253 1.818m-8.818 0c-.564.236-1.687.658-1.253 1.818m8.818 0c.236.564 .658 1.687 1.253 1.818M8 6c-.564.236-1.687.658-1.253 1.818m8.818 0c.236.564 .658 1.687 1.253 1.818m0 0c.564 .236 1.687 .658 1.818 1.253m-8.818 0c-.564 .236-1.687 .658-1.253 1.818m13.36 0C19.832 6.477 21.246 6 22.5 6S25.332 6.477 26.318 6.253"
              />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 text-center">
            Recent Activity
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 bg-gray-50 rounded-lg">
              <span>Profile viewed</span>
              <span className="font-semibold text-primary">2h ago</span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 bg-gray-50 rounded-lg">
              <span>Booking confirmed</span>
              <span className="font-semibold text-emerald-600">1 day ago</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 sm:mt-12 p-6 sm:p-8 bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl shadow-lg">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Upcoming Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="group flex items-center gap-3 sm:gap-4 p-5 sm:p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-primary hover:shadow-lg transition-all cursor-pointer">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-all flex-shrink-0">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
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
          <div className="group flex items-center gap-3 sm:gap-4 p-5 sm:p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-primary hover:shadow-lg transition-all cursor-pointer">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-200 transition-all flex-shrink-0">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600"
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
