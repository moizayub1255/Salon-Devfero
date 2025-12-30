import React from "react";
import { Link } from "react-router-dom";

const AdminStats = ({ bookings, users, staffUsers, services }) => {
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
            className={`${textColor} text-xs md:text-sm font-semibold mb-2 md:mb-3`}
          >
            {title}
          </p>
          <div className="flex items-center justify-center gap-2">
            <p className="text-3xl md:text-4xl font-bold text-white leading-tight line-clamp-1">
              {value}
            </p>
            {trend && (
              <span
                className={`text-xl md:text-2xl font-bold flex-shrink-0 ${
                  trend === "up" ? "text-green-400" : "text-red-400"
                }`}
              >
                {trend === "up" ? "↑" : "↓"}
              </span>
            )}
          </div>
        </div>
      </div>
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
          textColor="text-blue-200"
          trend={calculateTrend(bookings)}
        />
        <StatCard
          title="Total Staff"
          value={staffUsers.length}
          gradient="from-green-900 to-green-800"
          borderColor="border-green-700"
          textColor="text-green-200"
          trend={calculateTrend(staffUsers)}
        />
        <StatCard
          title="Total Users"
          value={users.length}
          gradient="from-purple-900 to-purple-800"
          borderColor="border-purple-700"
          textColor="text-purple-200"
          trend={calculateTrend(users)}
        />
        <StatCard
          title="Total Services"
          value={services.length}
          gradient="from-amber-900 to-amber-800"
          borderColor="border-amber-700"
          textColor="text-amber-200"
          trend={calculateTrend(services)}
        />
      </div>

      {/* Visible gap between stat cards and summary section */}
      <div className="h-6 md:h-8"></div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Bookings Card */}
        <Link
          to="/admin/bookings"
          className="bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-blue-600 rounded-lg p-8 hover:shadow-xl hover:shadow-blue-500/20 transition-all group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-blue-400 group-hover:text-blue-300">
                Bookings
              </h3>
              <p className="text-sm text-slate-400 mt-1">Manage all bookings</p>
            </div>
            <div className="text-4xl text-blue-500 group-hover:text-blue-400">
              →
            </div>
          </div>
        </Link>

        {/* Walk-ins Card */}
        <Link
          to="/admin/walk-ins"
          className="bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-red-600 rounded-lg p-8 hover:shadow-xl hover:shadow-red-500/20 transition-all group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-red-400 group-hover:text-red-300">
                Walk-Ins
              </h3>
              <p className="text-sm text-slate-400 mt-1">Walk-in payments</p>
            </div>
            <div className="text-4xl text-red-500 group-hover:text-red-400">
              →
            </div>
          </div>
        </Link>

        {/* Staff Card */}
        <Link
          to="/admin/staff"
          className="bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-green-600 rounded-lg p-8 hover:shadow-xl hover:shadow-green-500/20 transition-all group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-green-400 group-hover:text-green-300">
                Staff
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                Manage staff members
              </p>
            </div>
            <div className="text-4xl text-green-500 group-hover:text-green-400">
              →
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
};

export default AdminStats;
