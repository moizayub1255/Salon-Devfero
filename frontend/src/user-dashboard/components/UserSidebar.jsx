import React from "react";
import { Link, useLocation } from "react-router-dom";
import { THEME } from "../../config/theme";
import { BarChart3Icon, UserIcon, CalendarIcon, LogOutIcon } from "./Icons";

const UserSidebar = ({ user, onLogout, isOpen, onToggle, isMobile }) => {
  const location = useLocation();
  const getIcon = (iconKey) => {
    switch (iconKey) {
      case "dashboard":
        return BarChart3Icon;
      case "profile":
        return UserIcon;
      case "bookings":
        return CalendarIcon;
      default:
        return BarChart3Icon;
    }
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", iconKey: "dashboard" },
    { id: "profile", label: "My Profile", iconKey: "profile" },
    { id: "bookings", label: "My Bookings", iconKey: "bookings" },
  ];

  return (
    <aside
      className={`user-sidebar ${isMobile && isOpen ? "sidebar-open" : ""}`}
    >
      {/* Logo/Header */}
      <div className="p-6 border-b border-gray-100">
        {/* User Info */}
        {user && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shadow-md text-white font-semibold"
              style={{
                backgroundImage: `linear-gradient(to bottom right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
              }}
            >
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
        {menuItems.map((item) => {
          const Icon = getIcon(item.iconKey);
          const to = `/user-dashboard/${item.id === "dashboard" ? "" : item.id}`;
          const isActive = location.pathname === to;
          return (
            <Link
              key={item.id}
              to={to}
              className={`nav-item flex items-center gap-3 p-4 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "nav-item active bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] border border-[var(--primary)] shadow-md text-white font-semibold"
                  : "hover:bg-[var(--bg-light)] hover:shadow-md"
              }`}
            >
              <Icon size="xl" />
              <span className="font-medium text-sm text-gray-900 group-hover:text-[var(--primary)]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="absolute bottom-6 left-6 right-6">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 hover:border-[var(--primary-light)] hover:bg-[var(--primary-light)]/20 hover:text-[var(--primary)] transition-all duration-200 text-left"
        >
          <LogOutIcon size="xl" />
          <span>Logout</span>
        </button>
      </div>

      {/* Mobile Toggle - Hidden on desktop */}
      {isMobile && (
        <button
          className="md:hidden absolute -right-12 top-6 p-3 bg-white shadow-lg rounded-l-xl border border-gray-200 hover:bg-[var(--bg-light)]"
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
