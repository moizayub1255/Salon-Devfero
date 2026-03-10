import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";
import { useLocation } from "react-router-dom";
import Avatar from "../../components/Avatar";

const WorkerSidebar = ({
  currentView,
  onTabChange,
  staffUser,
  onLogout,
  onEditProfile,
  isOpen,
  onToggle,
}) => {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close sidebar on mobile when tab changes
  useEffect(() => {
    if (isMobile && isOpen) {
      const timer = setTimeout(() => {
        onToggle();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [currentView]);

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
            d="M3 12l9-9 9 9M4 10v10a1 1 0 001 1h4a1 1 0 001-1v-6h4v6a1 1 0 001 1h4a1 1 0 001-1V10"
          />
        </svg>
      ),
    },
    {
      id: "bookings",
      label: "My Bookings",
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
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
          />
        </svg>
      ),
    },
    {
      id: "payments",
      label: "Payments",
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
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      id: "leaves",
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
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
    },
  ];

  const handleTabClick = (tabId) => {
    onTabChange(tabId);
  };

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <aside
      style={{
        position: isMobile && !isOpen ? "fixed" : "fixed",
        left: 0,
        top: 0,
        height: "100vh",
        width: isMobile && !isOpen ? 0 : "260px",
        backgroundColor: THEME.BG_PRIMARY,
        color: "#1F2937",
        zIndex: 40,
        overflow: "hidden",
        boxShadow: "2px 0 16px 2px rgba(0, 0, 0, 0.08)",
        borderRight: `1px solid #e5e5e5`,
        transition: "width 0.3s ease",
      }}
    >
      {/* Header */}
      <div
        // style={{
        //   padding: "20px",
        //   borderBottom: `1px solid #e5e5e5`,
        //   display: "flex",
        //   justifyContent: "space-between",
        //   alignItems: "center",
        // }}
      >
        {/* <h1
          style={{
            margin: 0,
            fontSize: "20px",
            fontWeight: 700,
            color: THEME.SECONDARY,
          }}
        >
          Staff
        </h1> */}
        {isMobile && (
          <button
            onClick={onToggle}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
            }}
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
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* User Profile Card */}
      {staffUser && (
        <div
          style={{
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            borderBottom: `1px solid #e5e5e5`,
          }}
        >
          <Avatar
            user={staffUser}
            name={staffUser.name || "Staff"}
            size={40}
            accent={THEME.SECONDARY}
          />
          <div
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: "14px",
                color: "#1f2937",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {staffUser.name || "Staff Member"}
            </div>
            <div
              style={{
                fontSize: "12px",
                color: "#9ca3af",
              }}
            >
              {staffUser.role || "Staff"}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <nav style={{ padding: "12px" }}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
            style={{
              width: "100%",
              padding: "12px 16px",
              marginBottom: "4px",
              border: "none",
              background:
                currentView === item.id ? THEME.PRIMARY : "transparent",
              color: currentView === item.id ? "#FFFFFF" : "#6b7280",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              borderRadius: "8px",
              transition: "all 0.2s ease",
              fontWeight: currentView === item.id ? 600 : 500,
              fontSize: "14px",
              fontFamily: "Poppins, sans-serif",
            }}
            onMouseEnter={(e) => {
              if (currentView !== item.id) {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
              }
            }}
            onMouseLeave={(e) => {
              if (currentView !== item.id) {
                e.currentTarget.style.backgroundColor = "transparent";
              }
            }}
          >
            <span style={{ display: "flex", alignItems: "center" }}>
              {item.icon}
            </span>
            <span style={{ flex: 1, textAlign: "left" }}>{item.label}</span>
            {currentView === item.id && (
              <div
                style={{
                  width: "4px",
                  height: "4px",
                  borderRadius: "50%",
                  backgroundColor: THEME.SECONDARY,
                }}
              />
            )}
          </button>
        ))}
      </nav>

      {/* Footer Actions */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "12px",
          borderTop: `1px solid #e5e5e5`,
          backgroundColor: THEME.BG_PRIMARY,
        }}
      >
        <button
          onClick={() => onEditProfile?.()}
          style={{
            width: "100%",
            padding: "12px 16px",
            marginBottom: "8px",
            border: "none",
            background: "#f3f4f6",
            color: "#374151",
            cursor: "pointer",
            borderRadius: "8px",
            transition: "all 0.2s ease",
            fontWeight: 500,
            fontSize: "14px",
            fontFamily: "Poppins, sans-serif",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            justifyContent: "center",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#e5e7eb";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#f3f4f6";
          }}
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
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
          Edit Profile
        </button>
        <button
          onClick={handleLogoutClick}
          style={{
            width: "100%",
            padding: "12px 16px",
            border: "none",
            background: `${THEME.SECONDARY}15`,
            color: THEME.SECONDARY,
            cursor: "pointer",
            borderRadius: "8px",
            transition: "all 0.2s ease",
            fontWeight: 500,
            fontSize: "14px",
            fontFamily: "Poppins, sans-serif",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            justifyContent: "center",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = `${THEME.SECONDARY}25`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = `${THEME.SECONDARY}15`;
          }}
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
  );
};

export default WorkerSidebar;
