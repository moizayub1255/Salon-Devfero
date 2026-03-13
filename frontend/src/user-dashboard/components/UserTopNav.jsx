import React from "react";
// import UserDropdown from "../../../components/UserDropdown";
// import { THEME } from "../../../config/theme";

const UserTopNav = ({
  title = "My Dashboard",
  onMenuToggle,
  user,
  isMobileOpen,
  isMobile,
}) => {
  return (
    <div className="user-topnav flex items-center justify-between w-full h-full">
      {/* Left: Mobile menu toggle + Title */}
      <div className="flex items-center gap-4">
        {isMobile && (
          <button
            onClick={onMenuToggle}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors md:hidden"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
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

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-lg">U</span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-2xl font-playfair font-bold text-gray-900 leading-tight">
              {title}
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Right: User actions */}
      <div className="flex items-center gap-4">
        {/* Notifications bell - Future */}
        <button className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all relative">
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11 6 0v-1m-6 0H9"
            />
          </svg>
          <span className="absolute top-1 right-1 block w-2 h-2 bg-red-400 border-2 border-white rounded-full"></span>
        </button>

        {/* User Avatar Button */}
        <button className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 transition-all">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-lg">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          </div>
          <div className="hidden md:block min-w-0 flex-1">
            <p className="font-semibold text-gray-900 text-sm truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {user?.email || "customer"}
            </p>
          </div>
          <svg
            className="w-4 h-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default UserTopNav;
