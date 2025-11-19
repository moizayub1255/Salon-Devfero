import React from "react";
import { Link } from "react-router-dom";

const AdminStats = ({ bookings, users, staffUsers, services }) => {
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
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Users
          </p>
          <p className="text-4xl font-bold text-purple-600">{users.length}</p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Services
          </p>
          <p className="text-4xl font-bold text-orange-600">
            {services.length}
          </p>
        </div>
      </div>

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
a
        {/* Walk-ins Card */}
        <Link
          to="/admin/walk-ins"
          className="bg-white border-2 border-purple-300 rounded-lg p-8 hover:shadow-lg transition-shadow text-left group no-underline"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-purple-600 group-hover:text-purple-700">
                Walk-Ins
              </h3>
              <p className="text-sm text-gray-600 mt-1">Walk-in payments</p>
            </div>
            <div className="text-4xl text-purple-200 group-hover:text-purple-300">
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
