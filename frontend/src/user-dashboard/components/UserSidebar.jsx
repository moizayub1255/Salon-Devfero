import React from "react";
import { Link, useLocation } from "react-router-dom";
import { THEME } from "../../config/theme";
import { BarChart3Icon, UserIcon, CalendarIcon, LogOutIcon } from "./Icons";

const UserSidebar = ({
  user,
  onLogout,
  onEditProfile,
  isOpen,
  onToggle,
  isMobile,
}) => {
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
      style={{}}
    >
      {/* Logo/Header */}
      <div className="p-4 sm:p-6 border-b border-gray-100">
        {/* User Info */}
        {user && (
          <div className="flex items-center gap-3 p-3 sm:p-4 bg-gray-50 rounded-xl">
            <div
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-md text-white font-semibold flex-shrink-0"
              style={{
                backgroundImage: `linear-gradient(to bottom right, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
              }}
            >
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1 hidden sm:block">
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
      <nav className="p-3 sm:p-4 py-4 sm:py-6 space-y-1.5 sm:space-y-2">
        {menuItems.map((item) => {
          const Icon = getIcon(item.iconKey);
          const to = `/user-dashboard/${item.id === "dashboard" ? "" : item.id}`;
          const normalizedPath = location.pathname.replace(/\/+$/, "");
          const normalizedTo = to.replace(/\/+$/, "");
          const isActive = normalizedPath === normalizedTo;
          return (
            <Link
              key={item.id}
              to={to}
              className={`nav-item flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-xl transition-all duration-200 border-none shadow-none outline-none ring-0 text-sm ${isActive ? "ring-2 ring-primary shadow-xl border-2 border-primary/50" : ""}`}
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${THEME.PRIMARY}, ${THEME.SECONDARY})`
                  : "transparent",
                color: isActive ? "white" : "inherit",
                boxShadow: isActive
                  ? "0 8px 32px rgba(236,72,153,0.4)"
                  : "none",
                borderWidth: isActive ? "2px" : "0",
                borderStyle: "solid",
                borderColor: isActive ? `${THEME.PRIMARY}40` : "transparent",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = `${THEME.SECONDARY}20`;
                  e.currentTarget.style.color = THEME.SECONDARY;
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "inherit";
                }
              }}
            >
              <Icon size="md" />
              <span
                style={{ color: "inherit" }}
                className="font-medium truncate"
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-xl hover:border-[var(--primary-light)] hover:bg-[var(--primary-light)]/20 hover:text-[var(--primary)] transition-all duration-200 text-left text-sm"
        >
          <LogOutIcon size="md" />
          <span>Logout</span>
        </button>
      </div>

      {/* Mobile Toggle - Hidden on desktop */}
      {isMobile && (
        <button
          className="md:hidden absolute -right-12 top-6 p-2.5 sm:p-3 bg-white shadow-lg rounded-l-xl border border-gray-200 hover:bg-[var(--bg-light)]"
          onClick={onToggle}
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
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
