import React from "react";
import { Link } from "react-router-dom";
// import { THEME } from "../../../config/theme";

const UserSidebar = ({
  currentView,
  onViewChange,
  user,
  onLogout,
  isOpen,
  onToggle,
  isMobile,
}) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "profile", label: "My Profile", icon: "👤" },
    { id: "bookings", label: "My Bookings", icon: "📅" },
    // Future: { id: 'book-new', label: 'Book New', icon: '➕' }
  ];

  return (
    <aside
      className={`user-sidebar ${isMobile && isOpen ? "sidebar-open" : ""}`}
    >
      {/* Logo/Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">U</span>
          </div>
          <div>
            <h3 className="font-playfair text-xl font-bold text-gray-900 leading-tight">
              My Dashboard
            </h3>
            <p className="text-sm text-gray-500">Customer Portal</p>
          </div>
        </div>

        {/* User Info */}
        {user && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-gray-900 truncate text-sm">
                {user.name || "Customer"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user.email || user.phone || "user@example.com"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="p-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all duration-200 group ${
              currentView === item.id
                ? "nav-item active bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 shadow-sm"
                : "hover:bg-pink-50 hover:shadow-sm"
            }`}
            onClick={() => onViewChange(item.id)}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium text-gray-900 group-hover:text-pink-600">
              {item.label}
            </span>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="absolute bottom-6 left-6 right-6">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 transition-all duration-200 text-left"
        >
          <span className="text-xl">🚪</span>
          <span>Logout</span>
        </button>
      </div>

      {/* Mobile Toggle - Hidden on desktop */}
      {isMobile && (
        <button
          className="md:hidden absolute -right-12 top-6 p-3 bg-white shadow-lg rounded-l-xl border border-gray-200 hover:bg-pink-50"
          onClick={onToggle}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      )}
    </aside>
  );
};

export default UserSidebar;
