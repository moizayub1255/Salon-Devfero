import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";
import { useNavigate, useLocation } from "react-router-dom";
import Avatar from "../../components/Avatar";
import { useSettings } from "../../context/SettingsContext";

const ManagerSidebar = ({
  currentView,
  isOpen,
  onToggle,
  managerUser,
  onLogout,
  onEditProfile,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getSalonName } = useSettings();
  const salonName = getSalonName();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close sidebar on mobile when location changes (tab switching)
  // Only close if sidebar is open and we're on mobile
  useEffect(() => {
    if (isMobile && isOpen) {
      // Use setTimeout to allow navigation to complete first
      const timer = setTimeout(() => {
        onToggle();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  const [inventoryOpen, setInventoryOpen] = useState(
    location.pathname.startsWith("/manager/inventory") || false,
  );

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          style={{ color: "inherit" }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M3 12l9-9 9 9M4 10v10a1 1 0 001 1h4a1 1 0 001-1v-6h4v6a1 1 0 001 1h4a1 1 0 001-1V10"
          />
        </svg>
      ),
    },
    {
      id: "staff",
      label: "Staff Management",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          style={{ color: "inherit" }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M16 11c1.104 0 2 .896 2 2v5a2 2 0 01-2 2H8a2 2 0 01-2-2v-5c0-1.104.896-2 2-2h8zm-4-4a4 4 0 110-8 4 4 0 010 8z"
          />
        </svg>
      ),
    },
    {
      id: "leave",
      label: "Leave Requests",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          style={{ color: "inherit" }}
        >
          <rect
            x="3"
            y="4"
            width="18"
            height="18"
            rx="2"
            ry="2"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 2v4M8 2v4M3 10h18"
          />
        </svg>
      ),
    },
    {
      id: "inventory",
      label: "Inventory",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          style={{ color: "inherit" }}
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6l4 2"
          />
        </svg>
      ),
      subItems: [
        {
          id: "inventory-sale",
          label: "Products (Sale)",
          path: "/manager/inventory/sale",
        },
        {
          id: "inventory-salon",
          label: "Salon Supplies",
          path: "/manager/inventory/salon",
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Toggle Button - Hidden on desktop (lg: hidden) */}
      <button
        onClick={onToggle}
        className="fixed top-3 left-3 z-50 p-2 rounded-lg text-white transition-colors shadow-lg lg:hidden"
        style={{
          background: THEME.PRIMARY,
        }}
        title="Toggle sidebar"
        aria-label="Toggle sidebar"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Mobile Overlay */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={onToggle}
          style={{
            animation: "fadeIn 0.2s ease",
          }}
        ></div>
      )}

      {/* Sidebar - Always visible on desktop, slide-in on mobile */}
      <aside
        className={`manager-sidebar ${isOpen ? "open" : "closed"} ${
          isMobile && isOpen ? "sidebar-mobile-open" : ""
        }`}
        style={{
          background: THEME.BG_PRIMARY,
          position: "fixed",
          left: 0,
          top: 0,
          height: "100vh",
          width: "260px",
          minWidth: "260px",
          maxWidth: "260px",
          zIndex: 40,
          overflow: "hidden",
          boxShadow: "2px 0 8px rgba(0,0,0,0.04)",
          transform: isMobile
            ? isOpen
              ? "translateX(0)"
              : "translateX(-100%)"
            : "translateX(0)",
          transition: isMobile
            ? "transform 0.3s ease, box-shadow 0.3s ease"
            : "none",
        }}
      >
        <div
          className="p-6 border-b"
          style={{ borderColor: THEME.PRIMARY_DARK }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Avatar user={managerUser} size="md" />
            <div>
              <div
                className="text-xs font-medium"
                style={{ color: THEME.SECONDARY }}
              >
                {salonName || "Salon Name"}
              </div>
              <div className="text-sm font-bold text-gray-900">
                {managerUser?.name || "Manager"}
              </div>
            </div>
          </div>
        </div>

        <nav className="py-6 space-y-2 px-4">
          {navItems.map((item) => (
            <div key={item.id}>
              <button
                onClick={() => {
                  if (item.subItems) {
                    setInventoryOpen(!inventoryOpen);
                  } else {
                    navigate(
                      item.id === "dashboard"
                        ? "/manager-dashboard"
                        : `/manager/${item.id}`,
                    );
                    if (window.innerWidth < 1024) {
                      onToggle();
                    }
                  }
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-normal ${
                  (item.id === "dashboard" &&
                    location.pathname === "/manager-dashboard") ||
                  (item.id !== "dashboard" &&
                    location.pathname.includes(`/manager/${item.id}`))
                    ? "text-white"
                    : "text-black hover:bg-opacity-80"
                }`}
                style={
                  (item.id === "dashboard" &&
                    location.pathname === "/manager-dashboard") ||
                  (item.id !== "dashboard" &&
                    location.pathname.includes(`/manager/${item.id}`))
                    ? { background: THEME.PRIMARY }
                    : {}
                }
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>

                {item.subItems && (
                  <svg
                    className={`w-4 h-4 transition-transform ${inventoryOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                  </svg>
                )}
              </button>

              {item.subItems && inventoryOpen && (
                <div className="ml-4 mt-1 space-y-1">
                  {item.subItems.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={() => {
                        navigate(subItem.path);
                        if (window.innerWidth < 1024) {
                          onToggle();
                        }
                      }}
                      className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors font-normal ${
                        location.pathname === subItem.path
                          ? "text-white"
                          : "text-black hover:bg-opacity-80"
                      }`}
                      style={
                        location.pathname === subItem.path
                          ? { background: THEME.PRIMARY }
                          : {}
                      }
                    >
                      <span className="w-1 h-1 rounded-full bg-current"></span>
                      {subItem.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="absolute bottom-6 left-4 right-4 space-y-2">
          <button
            onClick={onEditProfile}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-black hover:bg-opacity-80 transition-colors text-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            My Profile
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors text-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default ManagerSidebar;
