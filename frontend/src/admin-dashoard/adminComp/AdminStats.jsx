import React from "react";
import { Link } from "react-router-dom";

const AdminStats = ({ bookings, users, staffUsers, services }) => {
<<<<<<< Updated upstream
  return (
    <section className="mb-12">
      {/* Stats Numbers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Bookings
          </p>
          <p className="text-4xl font-bold text-blue-600">{bookings.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Staff
          </p>
          <p className="text-4xl font-bold text-green-600">
            {staffUsers.length}
          </p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Users
          </p>
          <p className="text-4xl font-bold text-red-600">{users.length}</p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Services
          </p>
          <p className="text-4xl font-bold text-orange-600">
            {services.length}
=======
  // Simple trend calculation: compare first half vs second half
  const calculateTrend = (items) => {
    if (!items || items.length < 2) return null;
    const half = Math.floor(items.length / 2);
    const firstHalf = items.slice(0, half).length;
    const secondHalf = items.slice(half).length;
    return secondHalf > firstHalf
      ? "up"
      : secondHalf < firstHalf
      ? "down"
      : null;
  };

  const StatCard = ({
    title,
    value,
    gradient,
    borderColor,
    textColor,
    trend,
  }) => {
    return (
      <div
        className={`bg-gradient-to-br ${gradient} border ${borderColor} rounded-lg p-4 md:p-6 text-center hover:shadow-lg transition-all overflow-hidden`}
        style={{
          boxShadow: `0 4px 12px ${borderColor}20`,
        }}
      >
        <div className="relative">
          <p
            className={`text-xs md:text-sm font-semibold mb-2 md:mb-3`}
            style={{ color: "#000000" }}
          >
            {title}
>>>>>>> Stashed changes
          </p>
        </div>
      </div>
<<<<<<< Updated upstream
=======
    );
  };

  return (
    <section className="mb-8 md:mb-12">
      {/* Stats Numbers - No section background */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          title="Total Bookings"
          value={bookings.length}
          gradient="from-blue-900 to-blue-800"
          borderColor="border-blue-700"
          // textColor={black}
          trend={calculateTrend(bookings)}
        />
        <StatCard
          title="Total Staff"
          value={staffUsers.length}
          gradient="from-green-900 to-green-800"
          borderColor="border-green-700"
          trend={calculateTrend(staffUsers)}
        />
        <StatCard
          title="Total Users"
          value={users.length}
          gradient="from-purple-900 to-purple-800"
          borderColor="border-purple-700"
          trend={calculateTrend(users)}
        />
        <StatCard
          title="Total Services"
          value={services.length}
          gradient="from-amber-900 to-amber-800"
          borderColor="border-amber-700"
          trend={calculateTrend(services)}
        />
      </div>

      {/* Visible gap between stat cards and summary section */}
      <div className="h-6 md:h-8"></div>
>>>>>>> Stashed changes

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Bookings Card */}
        <Link
          to="/admin/bookings"
          className="bg-white border-2 border-blue-300 rounded-lg p-8 hover:shadow-lg transition-shadow text-left group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-blue-600 group-hover:text-blue-700">
                Bookings
              </h3>
              <p className="text-sm text-gray-600 mt-1">Manage all bookings</p>
            </div>
            <div className="text-4xl text-blue-200 group-hover:text-blue-300">
              →
            </div>
          </div>
        </Link>

        {/* Walk-ins Card */}
        <Link
          to="/admin/walk-ins"
          className="bg-white border-2 border-red-300 rounded-lg p-8 hover:shadow-lg transition-shadow text-left group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-red-600 group-hover:text-red-700">
                Walk-Ins
              </h3>
              <p className="text-sm text-gray-600 mt-1">Walk-in payments</p>
            </div>
            <div className="text-4xl text-red-200 group-hover:text-red-300">
              →
            </div>
          </div>
        </Link>

        {/* Staff Card */}
        <Link
          to="/admin/staff"
          className="bg-white border-2 border-green-300 rounded-lg p-8 hover:shadow-lg transition-shadow text-left group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-green-600 group-hover:text-green-700">
                Staff
              </h3>
              <p className="text-sm text-gray-600 mt-1">Manage staff members</p>
            </div>
            <div className="text-4xl text-green-200 group-hover:text-green-300">
              →
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
};

export default AdminStats;
