import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

const ManagerDashboardHome = ({
  managerUser,
  staffMembers = [],
  leaveRequests = [],
  onNavigate,
}) => {
  const [inventoryCount, setInventoryCount] = useState(0);
  const [loadingInventory, setLoadingInventory] = useState(true);

  // Handle navigation
  const handleNavigate = (view) => {
    if (!onNavigate) {
      return;
    }

    if (typeof onNavigate === "function") {
      try {
        onNavigate(view);
      } catch (error) {
        console.error("Error during navigation:", error);
      }
    }
  };

  // Calculate real data
  const staffCount = staffMembers.length;
  const activeStaff = staffMembers.filter((s) => s.isActive !== false).length;
  const pendingLeaves = leaveRequests.filter(
    (r) => r.status === "Pending",
  ).length;
  const approvedLeaves = leaveRequests.filter(
    (r) => r.status === "Approved",
  ).length;
  const rejectedLeaves = leaveRequests.filter(
    (r) => r.status === "Rejected",
  ).length;

  // Fetch inventory count
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const stored = localStorage.getItem("user");
        const token = stored ? JSON.parse(stored).token : null;

        if (!token) {
          setLoadingInventory(false);
          return;
        }

        const res = await fetch(`${INVENTORY_API_BASE}/inventory`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            const items = Array.isArray(data.data) ? data.data : [];
            setInventoryCount(items.length);
          }
        } else {
          setInventoryCount(0);
        }
      } catch (error) {
        console.error("Error fetching inventory:", error);
        setInventoryCount(0);
      } finally {
        setLoadingInventory(false);
      }
    };

    fetchInventory();
  }, []);

  const stats = [
    {
      title: "Total Staff",
      value: staffCount,
      subtitle: `${activeStaff} Active`,
      action: () => {
        handleNavigate("staff");
      },
      icon: (
        <svg
          className="w-10 h-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
          />
        </svg>
      ),
      gradient: `linear-gradient(135deg, ${THEME.PRIMARY} 0%, ${THEME.PRIMARY_DARK} 100%)`,
      actionText: "Manage Staff",
    },
    {
      title: "Pending Leaves",
      value: pendingLeaves,
      subtitle: `${approvedLeaves} Approved`,
      action: () => {
        handleNavigate("leave");
      },
      icon: (
        <svg
          className="w-10 h-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      gradient: `linear-gradient(135deg, ${THEME.PRIMARY} 0%, ${THEME.PRIMARY_LIGHT} 100%)`,
      actionText: "Review Requests",
    },
    {
      title: "Inventory Items",
      value: inventoryCount,
      subtitle: loadingInventory ? "Loading..." : "In Stock",
      action: () => {
        handleNavigate("inventory");
      },
      icon: (
        <svg
          className="w-10 h-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
          />
        </svg>
      ),
      gradient: `linear-gradient(135deg, ${THEME.SECONDARY} 0%, ${THEME.PRIMARY_LIGHT} 100%)`,
      actionText: "Manage Inventory",
    },
  ];

  return (
    <div
      className="p-6 lg:p-8 space-y-8"
      // style={{ backgroundColor: "#F5F5F5", minHeight: "100vh" }}
    >
      {/* Welcome Section */}
      <div
        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
        style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1
              className="text-2xl md:text-3xl font-bold text-gray-900"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Welcome back, {managerUser?.name || "Manager"}! 👋
            </h1>
            <p className="text-gray-500 mt-1 text-sm md:text-base">
              Here's what's happening with your salon today
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-xl shadow-sm">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards - Prominent Shadows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="group relative bg-white rounded-2xl p-6 cursor-pointer overflow-hidden"
            onClick={stat.action}
            style={{
              boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
              border: "1px solid rgba(0,0,0,0.05)",
            }}
          >
            {/* Gradient Background Accent */}
            <div
              className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-15 transform translate-x-8 -translate-y-8 transition-transform group-hover:scale-110"
              style={{ background: stat.gradient }}
            />

            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-xl bg-gray-50 shadow-sm">
                  <span
                    style={{
                      color:
                        idx === 0
                          ? THEME.PRIMARY
                          : idx === 1
                            ? "#F59E0B"
                            : "#10B981",
                    }}
                  >
                    {stat.icon}
                  </span>
                </div>
                <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full shadow-sm">
                  {idx === 0 ? "Active" : idx === 1 ? "Pending" : "Available"}
                </span>
              </div>

              <p className="text-gray-500 text-sm font-medium mb-1">
                {stat.title}
              </p>
              <p
                className="text-4xl font-bold text-gray-900 mb-1"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {stat.value}
              </p>
              <p className="text-xs text-gray-400 mb-4">{stat.subtitle}</p>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  stat.action();
                }}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 hover:gap-3"
                style={{
                  background: stat.gradient,
                  color: "white",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                }}
              >
                {stat.actionText}
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Overview Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Your Responsibilities */}
        <div
          className="bg-white rounded-2xl p-6"
          style={{
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
            border: "1px solid rgba(0,0,0,0.05)",
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-pink-50 shadow-sm">
              <svg
                className="w-5 h-5"
                style={{ color: THEME.PRIMARY }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
            </div>
            <h2
              className="text-lg font-bold text-gray-900"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Your Responsibilities
            </h2>
          </div>

          <div className="space-y-4">
            <div
              className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-pink-50 transition-colors cursor-pointer group shadow-sm"
              onClick={() => handleNavigate("staff")}
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <span
                  className="text-lg font-bold"
                  style={{ color: THEME.PRIMARY }}
                >
                  1
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Staff Management
                </h3>
                <p className="text-sm text-gray-500">
                  Manage {staffCount} staff members, track roles and performance
                </p>
              </div>
            </div>

            <div
              className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-yellow-50 transition-colors cursor-pointer group shadow-sm"
              onClick={() => handleNavigate("leave")}
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <span className="text-lg font-bold text-yellow-600">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Leave Approvals
                </h3>
                <p className="text-sm text-gray-500">
                  {pendingLeaves} pending requests need your attention
                </p>
              </div>
            </div>

            <div
              className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-green-50 transition-colors cursor-pointer group shadow-sm"
              onClick={() => handleNavigate("inventory")}
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <span className="text-lg font-bold text-green-600">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Inventory Control
                </h3>
                <p className="text-sm text-gray-500">
                  {inventoryCount} items in stock - manage supplies efficiently
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Today's Overview Stats */}
        <div
          className="bg-white rounded-2xl p-6"
          style={{
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
            border: "1px solid rgba(0,0,0,0.05)",
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-pink-50 shadow-sm">
              <svg
                className="w-5 h-5"
                style={{ color: THEME.PRIMARY }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h2
              className="text-lg font-bold text-gray-900"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Today's Overview
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-pink-50 to-pink-100/50 border border-pink-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                  <svg
                    className="w-5 h-5"
                    style={{ color: THEME.PRIMARY }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <span className="font-medium text-gray-700">Total Staff</span>
              </div>
              <span
                className="text-2xl font-bold"
                style={{ color: THEME.PRIMARY }}
              >
                {staffCount}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-yellow-50 to-yellow-100/50 border border-yellow-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-yellow-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <span className="font-medium text-gray-700">
                  Pending Requests
                </span>
              </div>
              <span className="text-2xl font-bold text-yellow-600">
                {pendingLeaves}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-green-50 to-green-100/50 border border-green-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <span className="font-medium text-gray-700">
                  Approved Leaves
                </span>
              </div>
              <span className="text-2xl font-bold text-green-600">
                {approvedLeaves}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-red-50 to-red-100/50 border border-red-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <span className="font-medium text-gray-700">
                  Rejected Leaves
                </span>
              </div>
              <span className="text-2xl font-bold text-red-600">
                {rejectedLeaves}
              </span>
            </div>
          </div>

          {/* Quick Action Button */}
          <button
            onClick={() => handleNavigate("staff")}
            className="w-full mt-6 py-3 px-4 rounded-xl text-white font-medium flex items-center justify-center gap-2 transition-all hover:gap-3"
            style={{
              background: `linear-gradient(135deg, ${THEME.PRIMARY} 0%, ${THEME.PRIMARY_DARK} 100%)`,
              boxShadow: "0 4px 15px rgba(212, 51, 101, 0.4)",
            }}
          >
            <span>View All Staff</span>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboardHome;
