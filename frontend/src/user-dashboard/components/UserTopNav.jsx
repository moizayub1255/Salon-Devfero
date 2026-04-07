import React, { useState, useRef, useEffect } from "react";
import { THEME } from "../../config/theme";
import Avatar from "../../components/Avatar";

const UserTopNav = ({
  title = "Dashboard",
  onMenuToggle,
  user,
  isMobileOpen,
  isMobile,
  onLogout,
  onEditProfile,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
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

  const handleEditProfile = () => {
    onEditProfile?.();
    setProfileOpen(false);
  };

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

  return (
    <header className="fixed top-0 left-0 md:left-[260px] right-0 z-40 flex items-center justify-between py-3 sm:py-4 px-4 sm:px-6 bg-white border-b border-gray-200 shadow-sm">
      {/* Left: Menu toggle + Title */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Toggle sidebar"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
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
          <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900 truncate">
            {title}
          </h1>
          {user && (
            <p className="text-xs sm:text-sm text-gray-500 truncate hidden md:block">
              {user.email || "customer@example.com"}
            </p>
          )}
        </div>
      </div>

      {/* Right: Profile Dropdown */}
      <div
        className="relative flex items-center gap-2 sm:gap-3 flex-shrink-0"
        ref={profileRef}
      >
        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center gap-2 p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title={user?.name || "Profile"}
        >
          <Avatar user={user} size="md" />
          <span className="hidden sm:inline text-sm font-medium text-gray-900 truncate max-w-[140px] sm:max-w-[200px]">
            {user?.name || "User"}
          </span>
        </button>
        {profileOpen && (
          <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-50 py-1 origin-top-right">
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="font-semibold text-gray-900 text-sm">
                {user?.name || "User"}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {user?.email || "customer@example.com"}
              </div>
            </div>
            <button
              onClick={handleEditProfile}
              className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3 border-b border-gray-100"
            >
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              Edit Profile
            </button>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-b-xl transition-colors flex items-center gap-3"
            >
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
              </svg>
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default UserTopNav;
