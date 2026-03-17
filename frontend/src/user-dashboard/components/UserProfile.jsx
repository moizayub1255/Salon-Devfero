import React from "react";
import { Link } from "react-router-dom";
import { useUserDashboard } from "../context/UserDashboardContext";

// EditProfileModal handled by parent UserDashboard

const UserProfile = () => {
  const { user, onEditProfile, bookings, services } = useUserDashboard();
  const upcomingCount = bookings.filter(
    (b) =>
      b.status !== "Cancelled" &&
      b.status !== "Completed" &&
      new Date(`${new Date(b.date).toDateString()} ${b.timeSlot}`) > new Date(),
  ).length;

  const totalBookings = bookings.length;
  const uniqueServices = new Set(bookings.map((b) => b.serviceId)).size;

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="user-card">
        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-8">
          <div className="flex-shrink-0 lg:w-40">
            <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-3xl flex items-center justify-center shadow-2xl mx-auto lg:mx-0 border-4 border-white bg-gradient-to-br from-pink-500 to-rose-600">
              <svg
                className="w-16 h-16 text-white drop-shadow-lg"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.93 17.93 0 0112 21.75a17.93 17.93 0 01-2.499-.618z"
                />
              </svg>
            </div>
          </div>
          <div className="flex-1 text-center lg:text-left mt-6 lg:mt-0">
            <h1 className="text-4xl lg:text-5xl font-playfair font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-black bg-clip-text text-transparent mb-4">
              {user?.name || "Your Profile"}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl leading-relaxed">
              Manage your account details, preferences, and booking history.
            </p>
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
              <button
                onClick={onEditProfile}
                className="user-btn user-btn-primary text-lg px-8 py-4 font-semibold shadow-lg"
              >
                Edit Profile
              </button>
              <Link
                to="/services"
                className="user-btn user-btn-secondary text-lg px-8 py-4 font-semibold flex items-center gap-2"
              >
                <svg
                  className="w-7 h-7"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6.75 3v2.25M17.25 3v2.25m-10.5 9h12a2.25 2.25 0 002.25 2.25M6.75 21H3m3 3h10.5a2.25 2.25 0 002.25-2.25V9m-19.5 9V7.5A2.25 2.25 0 016.75 5.25h10.5A2.25 2.25 0 0121 7.5v10.5a2.25 2.25 0 01-2.25 2.25H9.75"
                  />
                </svg>
                Book Service
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Stats */}
      <div className="user-stats-grid">
        <div className="user-card text-center p-10">
          <svg
            className="w-14 h-14 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6.75 3v2.25M17.25 3v2.25m-10.5 9h12a2.25 2.25 0 002.25 2.25M6.75 21H3m3 3h10.5a2.25 2.25 0 002.25-2.25V9m-19.5 9V7.5A2.25 2.25 0 016.75 5.25h10.5A2.25 2.25 0 0121 7.5v10.5a2.25 2.25 0 01-2.25 2.25H9.75"
            />
          </svg>
          <h3 className="text-2xl font-bold mb-2">Upcoming</h3>
          <div className="text-4xl font-bold text-pink-600 mb-2">
            {upcomingCount}
          </div>
          <p className="text-gray-600 text-lg">
            {upcomingCount === 1 ? "appointment" : "appointments"}
          </p>
        </div>

        <div className="user-card text-center p-10">
          <svg
            className="w-14 h-14 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6.75 3v2.25M17.25 3v2.25m-10.5 9h12a2.25 2.25 0 002.25 2.25M6.75 21H3m3 3h10.5a2.25 2.25 0 002.25-2.25V9m-19.5 9V7.5A2.25 2.25 0 016.75 5.25h10.5A2.25 2.25 0 0121 7.5v10.5a2.25 2.25 0 01-2.25 2.25H9.75"
            />
          </svg>
          <h3 className="text-2xl font-bold mb-2">Total Bookings</h3>
          <div className="text-4xl font-bold text-blue-600 mb-2">
            {totalBookings}
          </div>
          <p className="text-gray-600 text-lg">Lifetime services</p>
        </div>

        <div className="user-card text-center p-10">
          <svg
            className="w-14 h-14 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 7.75a1.227 1.227 0 110-2.456A1.227 1.227 0 0112 7.75zm5.856-2.256a1.227 1.227 0 11-2.456 0 1.227 1.227 0 012.456 0zm-1.505 5.772l.856.852M4 15.25l.856 1.442M12 15.75l.856-1.442M9.5 18.75l.856-1.442M15.75 18.75l.856-1.442M7.75 16.25L9.5 15.75"
            />
          </svg>
          <h3 className="text-2xl font-bold mb-2">Services Used</h3>
          <div className="text-4xl font-bold text-emerald-600 mb-2">
            {uniqueServices}
          </div>
          <svg
            className="w-14 h-14 mx-auto mb-4"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
            />
          </svg>
          <p className="text-gray-600 text-lg">Unique services</p>
        </div>
      </div>

      {/* Account Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="user-card p-8">
          <h3 className="text-2xl font-playfair font-bold mb-6 flex items-center gap-3">
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.93 17.93 0 0112 21.75a17.93 17.93 0 01-2.499-.618z"
              />
            </svg>
            Account Details
          </h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-2">
                Full Name
              </label>
              <div className="p-4 bg-gray-50 rounded-xl font-semibold text-lg">
                {user?.name || "Not set"}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-2">
                Email
              </label>
              <div className="p-4 bg-gray-50 rounded-xl font-semibold text-lg">
                {user?.email || "Not set"}
              </div>
            </div>
            {user?.phone && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">
                  Phone
                </label>
                <div className="p-4 bg-gray-50 rounded-xl font-semibold text-lg">
                  {user.phone}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="user-card p-8">
          <h3 className="text-2xl font-playfair font-bold mb-6">Quick Links</h3>
          <div className="space-y-4">
            <Link className="group flex items-center gap-4 p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-primary hover:shadow-lg transition-all">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6.75 3v2.25M17.25 3v2.25m-10.5 9h12a2.25 2.25 0 002.25 2.25M6.75 21H3m3 3h10.5a2.25 2.25 0 002.25-2.25V9m-19.5 9V7.5A2.25 2.25 0 016.75 5.25h10.5A2.25 2.25 0 0121 7.5v10.5a2.25 2.25 0 01-2.25 2.25H9.75"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-lg mb-1 text-gray-900 group-hover:text-blue-600">
                  View Bookings
                </h4>
                <p className="text-gray-600">Manage appointments</p>
              </div>
            </Link>
            <button className="group w-full flex items-center gap-4 p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-primary hover:shadow-lg transition-all cursor-pointer">
              <div className="w-14 h-14 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 7.75a1.227 1.227 0 110-2.456A1.227 1.227 0 0112 7.75zm5.856-2.256a1.227 1.227 0 11-2.456 0 1.227 1.227 0 012.456 0zm-1.505 5.772l.856.852M4 15.25l.856 1.442M12 15.75l.856-1.442M9.5 18.75l.856-1.442M15.75 18.75l.856-1.442M7.75 16.25L9.5 15.75"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-lg mb-1 text-gray-900 group-hover:text-emerald-600">
                  Privacy Settings
                </h4>
                <p className="text-gray-600">Manage preferences</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
