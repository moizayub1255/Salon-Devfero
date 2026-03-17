import React from "react";
import { Link } from "react-router-dom";
import { THEME } from "../../config/theme";
import { BarChart3Icon, UserIcon, CalendarIcon, LogOutIcon } from "./Icons";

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
    { id: "dashboard", label: "Dashboard", icon: BarChart3Icon },
    { id: "profile", label: "My Profile", icon: UserIcon },
    { id: "bookings", label: "My Bookings", icon: CalendarIcon },
  ];

  const getIconComponent = (IconComponent) => <IconComponent size="xl" />;

  return (
    <aside
      className={`user-sidebar ${isMobile && isOpen ? "sidebar-open" : ""}`}
    >
      {/* Logo/Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{
              backgroundImage: `linear-gradient(to right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
            }}
          >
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
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
              style={{
                backgroundImage: `linear-gradient(to bottom right, ${THEME.PRIMARY}, ${THEME.SECONDARY})`,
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
        {menuItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all duration-200 group ${
              currentView === item.id
                ? "nav-item active bg-gradient-to-r from-[var(--primary-light)] to-[var(--bg-light)] border border-[var(--primary)] shadow-md"
                : "hover:bg-[var(--bg-light)] hover:shadow-md"
            }`}
            onClick={() => onViewChange(item.id)}
          >
            {getIconComponent(item.icon)}
            <span className="font-medium text-gray-900 group-hover:text-[var(--primary)]">
              {item.label}
            </span>
          </div>
        ))}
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
