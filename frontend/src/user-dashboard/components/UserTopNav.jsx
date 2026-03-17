import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import { THEME } from "../../config/theme";

const UserTopNav = ({
  title = "Dashboard",
  onMenuToggle,
  user,
  isMobileOpen,
  isMobile,
  onLogout, // New prop for logout
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileRef = useRef();

  useEffect(() => {
    const onDoc = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("userChanged"));
      window.location.href = "/signin";
    }
    setProfileOpen(false);
  };

  const navContent = (
    <header className="fixed top-0 left-0 md:left-[260px] right-0 z-40 flex items-center justify-between py-4 px-6 bg-white border-b border-gray-200 shadow-sm">
      {/* Left: Menu toggle + Title */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Toggle sidebar"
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
        <div className="min-w-0 flex-1">
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 truncate">
            {title}
          </h1>
          {user && (
            <p className="text-sm text-gray-500 truncate md:block hidden">
              {user.email || "customer@example.com"}
            </p>
          )}
        </div>
      </div>

      {/* Right: Notifications + Profile */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Notifications */}
        <div className="relative">
          {/* <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors relative"
            title="Notifications"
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
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span className="absolute -top-1 -right-1 block w-3 h-3 bg-red-400 border-2 border-white rounded-full"></span>
          </button> */}
          {notificationsOpen &&
            ReactDOM.createPortal(
              <div className="bg-white rounded-lg shadow-lg border border-gray-200 absolute right-0 mt-2 w-80 z-50 max-h-96 overflow-y-auto">
                <div className="p-4 border-b border-gray-200 font-semibold text-gray-900">
                  Notifications
                </div>
                <div className="p-4 text-sm text-gray-500">
                  No new notifications
                </div>
              </div>,
              document.body,
            )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title={user?.name || "Profile"}
          >
            <div
              className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)] flex items-center justify-center text-white font-semibold text-sm shadow-md"
              style={{
                "--primary": THEME.PRIMARY,
                "--primary-dark": THEME.PRIMARY_DARK,
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-gray-900 truncate max-w-[120px]">
              {user?.name || "User"}
            </span>
          </button>
          {profileOpen &&
            ReactDOM.createPortal(
              <div className="bg-white rounded-lg shadow-lg border border-gray-200 absolute right-0 mt-2 w-48 z-50">
                <div className="p-4 border-b border-gray-200">
                  <div className="font-semibold text-gray-900 text-sm">
                    {user?.name || "User"}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {user?.email || "customer@example.com"}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-b-lg transition-colors flex items-center gap-3"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
                  </svg>
                  Sign Out
                </button>
              </div>,
              document.body,
            )}
        </div>
      </div>
    </header>
  );

  return navContent;
};

export default UserTopNav;
