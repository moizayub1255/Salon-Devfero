import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Avatar from "../../components/Avatar";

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
  const [inventoryOpen, setInventoryOpen] = useState(
    location.pathname.startsWith("/manager/inventory") || false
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
      id: "staff",
      label: "Staff Management",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M17 20h5v-2a4 4 0 00-4-4h-1M12 7a4 4 0 100-8 4 4 0 000 8z"
          ></path>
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
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M8 7V3m8 4V3m-9 8h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          ></path>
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
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M20 7l-8-4-8 4m0 0l8 4m-8-4v10l8 4m0-10l8 4m-8-4v10M3 12a9 9 0 1118 0 9 9 0 01-18 0z"
          ></path>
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
      {/* Mobile Toggle Button */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-[#C59D5F] text-white hover:bg-[#b48c52] transition-colors"
        title="Toggle sidebar"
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
            strokeWidth="2"
            d="M4 6h16M4 12h16M4 18h16"
          ></path>
        </svg>
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-30"
          onClick={onToggle}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-[#C59D5F] text-black transition-all duration-300 z-40 lg:z-auto
          ${
            isOpen ? "w-64" : "w-0 lg:w-64"
          } overflow-hidden lg:relative lg:w-64`}
      >
        <div className="p-6 border-b border-blue-400">
          <div className="flex items-center gap-3">
            <Avatar user={managerUser} size="md" />
            <div>
              <h1 className="text-lg font-bold">Manager</h1>
              <p className="text-xs text-black">
                {managerUser?.name || "Manager"}
              </p>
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
                        : `/manager/${item.id}`
                    );
                    if (
                      typeof window !== "undefined" &&
                      window.innerWidth < 1024
                    ) {
                      onToggle();
                    }
                  }
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${
                      (item.id === "dashboard" &&
                        location.pathname === "/manager-dashboard") ||
                      (item.id !== "dashboard" &&
                        location.pathname.includes(`/manager/${item.id}`))
                        ? "bg-white text-black font-semibold"
                        : "text-black hover:bg-[#C59D5F]/20"
                    }`}
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                {item.subItems && (
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      inventoryOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    ></path>
                  </svg>
                )}
              </button>

              {/* Submenu */}
              {item.subItems && inventoryOpen && (
                <div className="ml-4 mt-1 space-y-1">
                  {item.subItems.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={() => {
                        navigate(subItem.path);
                        if (
                          typeof window !== "undefined" &&
                          window.innerWidth < 1024
                        ) {
                          onToggle();
                        }
                      }}
                      className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors
                        ${
                          location.pathname === subItem.path
                            ? "bg-white text-black font-semibold"
                            : "text-black hover:bg-[#C59D5F]/20"
                        }`}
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
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-black hover:bg-[#C59D5F]/20 transition-colors text-sm"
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
              ></path>
            </svg>
            My Profile
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-red-500 hover:bg-red-600 hover:text-black transition-colors text-sm"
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
              ></path>
            </svg>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default ManagerSidebar;
