import React from "react";

const TopNav = ({ adminUser, onLogout, onSearch }) => {
  return (
    <header className="w-full flex items-center justify-between py-3 px-4 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm">
      <div className="flex items-center gap-4">
        <div className="text-2xl font-bold text-gray-800">Dashboard</div>
        <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-1 gap-2">
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-4.35-4.35"
            ></path>
          </svg>
          <input
            onChange={(e) => onSearch && onSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-gray-600"
            placeholder="Search bookings, users..."
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition">
          <svg
            className="w-5 h-5 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h11z"
            ></path>
          </svg>
          <span className="absolute -top-1 -right-1 text-xs bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
            3
          </span>
        </button>

        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-700 text-right">
            <div className="font-medium">{adminUser?.name || "Admin"}</div>
            <div className="text-xs text-gray-500">Administrator</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-gray-600">
            {(adminUser?.name || "A").charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
