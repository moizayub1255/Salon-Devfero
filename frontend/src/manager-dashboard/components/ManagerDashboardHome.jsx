import React from "react";
import { THEME } from "../../config/theme";

const ManagerDashboardHome = ({
  managerUser,
  staffCount,
  pendingLeaveRequests,
  onNavigate,
}) => {
  const stats = [
    {
      title: "Staff Members",
      value: staffCount,
      icon: (
        <svg
          className="w-8 h-8 text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 20h5v-2a4 4 0 00-4-4h-1M12 7a4 4 0 100-8 4 4 0 000 8z"
          />
        </svg>
      ),
      bgColor: THEME.ADMIN_TAB_BG,
      action: () => onNavigate("staff"),
      actionText: "Manage Staff",
    },
    {
      title: "Pending Leave Requests",
      value: pendingLeaveRequests,
      icon: (
        <svg
          className="w-8 h-8 text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 17v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6"
          />
        </svg>
      ),
      bgColor: THEME.ADMIN_TAB_BG,
      action: () => onNavigate("leave"),
      actionText: "Review Requests",
    },
    {
      title: "Inventory Items",
      value: 0,
      icon: (
        <svg
          className="w-8 h-8 text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M16 3v4M8 3v4M3 11h18" />
        </svg>
      ),
      bgColor: THEME.ADMIN_TAB_BG,
      action: () => onNavigate("inventory"),
      actionText: "Manage Inventory",
    },
  ];

  return (
    <div
      className="p-6 lg:p-8 space-y-6"
      style={{ backgroundColor: "#fff", minHeight: "100vh" }}
    >
      <div className="flex items-center justify-between">
        {/* <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Manager Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Welcome back, {managerUser?.name}!
          </p>
        </div> */}
        {/* <div className="text-right hidden md:block">
          <p className="text-sm text-gray-600">Today</p>
          <p className="text-lg font-semibold text-gray-900">
            {new Date().toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div> */}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="rounded-lg p-4 md:p-6 border border-gray-200 hover:shadow-lg transition-shadow"
            style={{ background: stat.bgColor }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">
                  {stat.title}
                </p>
                <p className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
                  {stat.value}
                </p>
              </div>
              <span className="hidden sm:block">{stat.icon}</span>
            </div>
            <button
              onClick={stat.action}
              className="mt-4 w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {stat.actionText}
            </button>
          </div>
        ))}
      </div>

      {/* Overview Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Manager Responsibilities
        </h2>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-semibold">1</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Staff Management</h3>
              <p className="text-gray-600 text-sm">
                Add, edit, and manage your staff members. Track their roles and
                performance.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <span className="text-yellow-600 font-semibold">2</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Leave Approvals</h3>
              <p className="text-gray-600 text-sm">
                Review and approve staff leave requests. Maintain proper
                staffing levels.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-green-600 font-semibold">3</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Inventory Control</h3>
              <p className="text-gray-600 text-sm">
                Manage salon inventory, supplies, and stock levels.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Help Card */}
      {/* <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
        <h3 className="text-lg font-bold mb-2">Need Help?</h3>
        <p className="text-blue-50 text-sm">
          As a manager, you have access to manage staff members, review leave
          requests, and maintain inventory. Use the sidebar to navigate between
          different sections.
        </p>
      </div> */}
    </div>
  );
};

export default ManagerDashboardHome;
