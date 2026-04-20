import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Avatar from "../components/Avatar";
import { THEME } from "../config/theme";
import { useSettings } from "../context/SettingsContext";

const items = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: "/admin",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M3 13h2v8H3zM7 9h2v12H7zM11 5h2v16h-2zM15 8h2v13h-2zM19 3h2v18h-2z" />
      </svg>
    ),
  },
  {
    key: "appointments",
    label: "Appointments",
    path: "/admin/bookings",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" />
      </svg>
    ),
  },
  {
    key: "customers",
    label: "Customers",
    path: "/admin/customers",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
      </svg>
    ),
  },
  {
    key: "services",
    label: "Services",
    path: "/admin/service",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" />
      </svg>
    ),
  },
  {
    key: "staff",
    label: "Staff",
    path: "/admin/staff",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
      </svg>
    ),
  },
  {
    key: "reports",
    label: "Business Reports",
    path: "/admin/reports",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" />
      </svg>
    ),
  },
  {
    key: "payments",
    label: "Payments & Billing",
    path: "/admin/payments",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20 8H4V6h16m0 5H4c-1.1 0-2 .9-2 2v5c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-5c0-1.1-.9-2-2-2zm-1 6.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
      </svg>
    ),
  },
  {
    key: "marketing",
    label: "Marketing",
    path: "/admin/marketing",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9.5 3c-3.59 0-6.5 2.91-6.5 6.5S5.91 16 9.5 16s6.5-2.91 6.5-6.5S13.09 3 9.5 3m0 12C6.57 15 4 12.43 4 9.5S6.57 4 9.5 4 15 6.57 15 9.5 12.43 15 9.5 15zm7.5-7.5h4v2h-4z" />
      </svg>
    ),
  },
  {
    key: "inventory",
    label: "Inventory",
    isDropdown: true,
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
      </svg>
    ),
    subItems: [
      {
        key: "salon-inventory",
        label: "Salon Inventory (Internal Use)",
        path: "/admin/inventory/salon",
      },
      {
        key: "for-sale-inventory",
        label: "For Sale Inventory",
        path: "/admin/inventory/sale",
      },
    ],
  },
  {
    key: "settings",
    label: "Settings",
    path: "/admin/settings",
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.64l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.22-.07.49.12.64l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.64l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.49-.12-.64l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
      </svg>
    ),
  },
];

const Sidebar = ({
  mobileOpen = false,
  onClose,
  adminUser = null,
  onEditProfile,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getSalonName } = useSettings();
  const salonName = getSalonName();
  const [isClosing, setIsClosing] = React.useState(false);
  const [expandedDropdown, setExpandedDropdown] = React.useState(null);

  const handleClick = (path) => {
    navigate(path);
    if (onClose) {
      setIsClosing(true);
      setTimeout(() => {
        onClose();
        setIsClosing(false);
      }, 300);
    }
  };

  const handleClose = () => {
    if (onClose) {
      setIsClosing(true);
      setTimeout(() => {
        onClose();
        setIsClosing(false);
      }, 300);
    }
  };

  const toggleDropdown = (key) => {
    setExpandedDropdown(expandedDropdown === key ? null : key);
  };

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname === path;
  };

  const isDropdownActive = (subItems) => {
    return subItems.some((subItem) => isActive(subItem.path));
  };

  // Determine classes for responsive behavior; width is controlled by CSS var --admin-sidebar-width
  const desktopClass =
    "hidden md:flex md:flex-col md:fixed md:left-0 md:top-0 md:bottom-0 md:w-64 md:bg-white md:shadow-lg md:border-r md:border-gray-200 md:z-40 md:overflow-y-auto hide-scrollbar";
  const mobileClass = mobileOpen
    ? "fixed inset-0 z-50 bg-slate-900 p-5 overflow-auto"
    : "hidden";

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Avatar
          user={
            adminUser || {
              name: "Admin",
              profileImage: null,
            }
          }
          size="md"
        />
        <div>
          <div
            className="text-xs font-medium"
            style={{ color: THEME.SECONDARY }}
          >
            {salonName || "Salon Name"}
          </div>
          <div className="text-sm font-bold text-gray-900">
            {adminUser?.name || "Admin"}
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {items.map((it) => {
          if (it.isDropdown) {
            const dropdownActive = isDropdownActive(it.subItems);
            const isExpanded = expandedDropdown === it.key || dropdownActive;
            return (
              <div key={it.key}>
                <button
                  onClick={() => toggleDropdown(it.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all focus:outline-none cursor-pointer ${
                    dropdownActive
                      ? "font-semibold shadow-sm text-white"
                      : "text-gray-900 bg-transparent hover:bg-gray-50 hover:text-gray-900"
                  }`}
                  style={
                    dropdownActive
                      ? {
                          background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                        }
                      : {}
                  }
                >
                  <span
                    className={`shrink-0 w-5 h-5 flex items-center justify-center ${
                      dropdownActive ? "text-white" : "text-gray-500"
                    }`}
                  >
                    {it.icon}
                  </span>
                  <span className="flex-1 text-left">{it.label}</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                {isExpanded && (
                  <div className="pl-4 space-y-1 mt-1">
                    {it.subItems.map((subItem) => {
                      const subActive = isActive(subItem.path);
                      return (
                        <button
                          key={subItem.key}
                          onClick={() => handleClick(subItem.path)}
                          className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all focus:outline-none cursor-pointer ${
                            subActive
                              ? "font-semibold shadow-sm text-white"
                              : "text-gray-700 bg-transparent hover:bg-gray-50 hover:text-gray-900"
                          }`}
                          style={
                            subActive
                              ? {
                                  background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                                }
                              : {}
                          }
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                          <span className="text-left">{subItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const active = isActive(it.path);
          return (
            <button
              key={it.key}
              onClick={() => handleClick(it.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all focus:outline-none cursor-pointer ${
                active
                  ? "font-semibold shadow-sm text-white"
                  : "text-gray-900 bg-transparent hover:bg-gray-50 hover:text-gray-900"
              }`}
              style={
                active
                  ? {
                      background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                    }
                  : {}
              }
            >
              <span
                className={`shrink-0 w-5 h-5 flex items-center justify-center ${
                  active ? "text-white" : "text-gray-500"
                }`}
              >
                {it.icon}
              </span>
              <span className="flex-1 text-left">{it.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-8 border-t border-gray-200 pb-4">
        <button
          onClick={onEditProfile}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-all focus:outline-none cursor-pointer"
          style={{ background: THEME.PRIMARY }}
        >
          <svg
            className="w-5 h-5 text-white"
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
          <span className="flex-1 text-left">Edit Profile</span>
        </button>
        <div className="text-xs text-gray-400 font-medium mt-3">
          © {salonName || "Salon Name"}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div
            className={`mobile-sidebar-overlay ${isClosing ? "closing" : ""}`}
            onClick={handleClose}
          />
          <div
            className={`mobile-sidebar-panel hide-scrollbar ${
              isClosing ? "closing" : ""
            }`}
          >
            <div className="mobile-sidebar-header">
              <div className="flex items-center gap-3">
                <Avatar
                  user={
                    adminUser || {
                      name: "Admin",
                      profileImage: null,
                    }
                  }
                  size="md"
                />
                <div>
                  <div
                    className="text-xs font-medium"
                    style={{ color: THEME.SECONDARY }}
                  >
                    {salonName || "Salon Name"}
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    {adminUser?.name || "Admin"}
                  </div>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="mobile-sidebar-close-btn"
                aria-label="Close sidebar"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
              </button>
            </div>
            <div className="mobile-sidebar-content">
              <nav className="space-y-1">
                {items.map((it) => {
                  if (it.isDropdown) {
                    const isExpanded = expandedDropdown === it.key;
                    const dropdownActive = isDropdownActive(it.subItems);
                    return (
                      <div key={it.key}>
                        <button
                          onClick={() => toggleDropdown(it.key)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all focus:outline-none cursor-pointer ${
                            dropdownActive
                              ? "font-semibold shadow-sm text-white"
                              : "text-gray-900 bg-transparent hover:bg-gray-50 hover:text-gray-900"
                          }`}
                          style={
                            dropdownActive
                              ? {
                                  background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                                }
                              : {}
                          }
                        >
                          <span
                            className={`shrink-0 w-5 h-5 flex items-center justify-center ${
                              dropdownActive ? "text-white" : "text-gray-500"
                            }`}
                          >
                            {it.icon}
                          </span>
                          <span className="flex-1 text-left">{it.label}</span>
                          <svg
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                        {isExpanded && (
                          <div className="pl-4 space-y-1 mt-1">
                            {it.subItems.map((subItem) => {
                              const subActive = isActive(subItem.path);
                              return (
                                <button
                                  key={subItem.key}
                                  onClick={() => handleClick(subItem.path)}
                                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all focus:outline-none cursor-pointer ${
                                    subActive
                                      ? "font-semibold shadow-sm text-white"
                                      : "text-gray-700 bg-transparent hover:bg-gray-50 hover:text-gray-900"
                                  }`}
                                  style={
                                    subActive
                                      ? {
                                          background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                                        }
                                      : {}
                                  }
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                  <span className="text-left">
                                    {subItem.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const active = isActive(it.path);
                  return (
                    <button
                      key={it.key}
                      onClick={() => handleClick(it.path)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all focus:outline-none cursor-pointer ${
                        active
                          ? "font-semibold shadow-sm text-white"
                          : "text-gray-900 bg-transparent hover:bg-gray-50 hover:text-gray-900"
                      }`}
                      style={
                        active
                          ? {
                              background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                            }
                          : {}
                      }
                    >
                      <span
                        className={`shrink-0 w-5 h-5 flex items-center justify-center ${
                          active ? "text-white" : "text-gray-500"
                        }`}
                      >
                        {it.icon}
                      </span>
                      <span className="flex-1 text-left">{it.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-auto pt-8 border-t border-gray-200 flex flex-col gap-3">
                <button
                  onClick={() => {
                    onEditProfile?.();
                    handleClose();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white transition-all focus:outline-none cursor-pointer"
                  style={{ background: THEME.PRIMARY }}
                >
                  <svg
                    className="w-5 h-5 text-white"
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
                  <span className="flex-1 text-left">Edit Profile</span>
                </button>
                <div className="text-xs text-gray-400 font-medium mt-2">
                  © {salonName || "Salon Name"}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Desktop sidebar */}
      <aside className={desktopClass}>
        <div className="px-5 py-8 h-full flex flex-col">
          <SidebarContent />
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
