import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const items = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: "/admin",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 12l2-2m0 0l7-7 7 7M13 5v6h6"
        ></path>
      </svg>
    ),
  },
  {
    key: "appointments",
    label: "Appointments",
    path: "/admin/bookings",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M8 7V3m8 4V3M3 11h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        ></path>
      </svg>
    ),
  },
  {
    key: "customers",
    label: "Customers",
    path: "/admin/customers",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M17 20h5v-2a4 4 0 00-4-4h-1M9 20H4v-2a4 4 0 014-4h1m4-4a4 4 0 11-8 0 4 4 0 018 0z"
        ></path>
      </svg>
    ),
  },
  {
    key: "services",
    label: "Services",
    path: "/admin/service",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M20 13V7a2 2 0 00-2-2h-6M4 21v-7a4 4 0 014-4h12"
        ></path>
      </svg>
    ),
  },
  {
    key: "staff",
    label: "Staff",
    path: "/admin/staff",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M17 20h5v-2a4 4 0 00-4-4h-1M9 20H4v-2a4 4 0 014-4h1M12 7a4 4 0 100-8 4 4 0 000 8z"
        ></path>
      </svg>
    ),
  },
  {
    key: "reports",
    label: "Business Reports",
    path: "/admin/reports",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9 17v-6a2 2 0 012-2h2a2 2 0 012 2v6M3 21h18"
        ></path>
      </svg>
    ),
  },
  {
    key: "payments",
    label: "Payments & Billing",
    path: "/admin/payments",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z"
        ></path>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7"
        ></path>
      </svg>
    ),
  },
  {
    key: "marketing",
    label: "Marketing",
    path: "/admin/marketing",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M11 5h6l-1 9H6l1-9h4"
        ></path>
      </svg>
    ),
  },
  {
    key: "inventory",
    label: "Inventory",
    path: "/admin/inventory",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 7h18M3 12h18M3 17h18"
        ></path>
      </svg>
    ),
  },
  {
    key: "settings",
    label: "Settings",
    path: "/admin/settings",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 8v4l3 3"
        ></path>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82L4.21 4.21A2 2 0 016.04 1.38l.06.06a1.65 1.65 0 001.82.33H8a1.65 1.65 0 001-1.51V1a2 2 0 014 0v.09c.12.45.5.82 1 1.51h.06a1.65 1.65 0 001.82-.33l.06-.06A2 2 0 0119.79 4.21l-.06.06a1.65 1.65 0 00-.33 1.82V8c.45.12.82.5 1.51 1H21a2 2 0 010 4h-.09c-.63 0-1.08.39-1.51 1z"
        ></path>
      </svg>
    ),
  },
];

const Sidebar = ({ mobileOpen = false, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname === path;
  };

  // Determine classes for responsive behavior
  const desktopClass =
    "hidden md:block md:fixed md:left-0 md:top-0 md:bottom-0 md:w-64 md:bg-white md:shadow-lg md:border-r md:border-gray-100 md:z-20";
  const mobileClass = mobileOpen
    ? "fixed inset-0 z-40 bg-white p-5 overflow-auto"
    : "hidden";

  return (
    <>
      {/* Mobile overlay */}
      <div className={mobileClass} aria-hidden={!mobileOpen}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-200 to-rose-100 flex items-center justify-center text-emerald-700 font-bold">
              gf
            </div>
            <div>
              <div className="text-sm text-gray-500">glowFlow</div>
              <div className="text-lg font-semibold">Admin</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-600 hover:bg-gray-100 cursor-pointer"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        <nav className="space-y-2">
          {items.map((it) => {
            const active = isActive(it.path);
            return (
              <button
                key={it.key}
                onClick={() => handleClick(it.path)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors focus:outline-none cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 font-semibold"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span
                  className={`shrink-0 ${
                    active ? "text-rose-500" : "text-gray-400"
                  }`}
                >
                  {it.icon}
                </span>
                <span className="flex-1 text-left">{it.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-8 text-xs text-gray-400">© glowFlow</div>
      </div>

      {/* Desktop sidebar */}
      <aside className={desktopClass}>
        <div className="px-5 py-8 h-full flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-200 to-rose-100 flex items-center justify-center text-emerald-700 font-bold">
              gf
            </div>
            <div>
              <div className="text-sm text-gray-500">glowFlow</div>
              <div className="text-lg font-semibold">Admin</div>
            </div>
          </div>

          <nav className="space-y-2">
            {items.map((it) => {
              const active = isActive(it.path);
              return (
                <button
                  key={it.key}
                  onClick={() => handleClick(it.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors focus:outline-none cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 font-semibold"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`shrink-0 ${
                      active ? "text-rose-500" : "text-gray-400"
                    }`}
                  >
                    {it.icon}
                  </span>
                  <span className="flex-1 text-left">{it.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 text-xs text-gray-400">© glowFlow</div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
