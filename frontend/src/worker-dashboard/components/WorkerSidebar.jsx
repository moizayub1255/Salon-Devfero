import React from "react";
import { THEME } from "../../config/theme";
import Avatar from "../../components/Avatar";
import { useSettings } from "../../context/SettingsContext";

const WorkerSidebar = ({
  currentView,
  onTabChange,
  staffUser,
  onLogout,
  onEditProfile,
  isOpen,
  onToggle,
  isMobile,
  className = "",
}) => {
  const { getSalonName } = useSettings();
  const salonName = getSalonName();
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

  // Base sidebar style
  const sidebarStyle = {
    position: "fixed",
    left: 0,
    top: 0,
    height: "100vh",
    width: "260px",
    backgroundColor: THEME.BG_PRIMARY,
    color: "#1F2937",
    boxShadow: "2px 0 16px 2px rgba(0, 0, 0, 0.08)",
    borderRight: "1px solid #e5e5e5",
    transition: "transform 0.3s ease-in-out",
    zIndex: 100,
  };

  // Mobile-specific styles
  const mobileStyles = {
    ...sidebarStyle,
    transform: isOpen ? "translateX(0)" : "translateX(-100%)",
    boxShadow: isOpen ? "4px 0 20px rgba(0,0,0,0.2)" : "none",
  };

  // Desktop styles
  const desktopStyles = {
    ...sidebarStyle,
    zIndex: 40,
  };

  // If on mobile, add overlay when sidebar is open
  if (isMobile) {
    return (
      <>
        {/* Overlay */}
        {isOpen && (
          <div
            onClick={onToggle}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              zIndex: 99,
              transition: "opacity 0.3s ease-in-out",
            }}
          />
        )}

        {/* Sidebar */}
        <aside className={className} style={mobileStyles}>
          <div
            style={{
              padding: "16px",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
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
          </div>
          {staffUser && (
            <div
              style={{
                padding: "16px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                borderBottom: "1px solid #e5e5e5",
              }}
            >
              <Avatar
                user={staffUser}
                name={staffUser.name || "Staff"}
                size={40}
                accent={THEME.SECONDARY}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "13px",
                    color: THEME.SECONDARY,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    marginBottom: "2px",
                    
                  }}
                >
                  {salonName || "Salon Name"}
                </div>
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
              </div>
            </div>
          )}
          <nav style={{ padding: "12px" }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  onToggle(); // Close sidebar after navigation on mobile
                }}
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
                  fontWeight: currentView === item.id ? 600 : 500,
                  fontSize: "14px",
                }}
              >
                {item.icon}
                <span style={{ flex: 1, textAlign: "left" }}>{item.label}</span>
              </button>
            ))}
          </nav>
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: "12px",
              borderTop: "1px solid #e5e5e5",
            }}
          >
            <button
              onClick={onEditProfile}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "8px",
                border: "none",
                background: "#f3f4f6",
                color: "#374151",
                cursor: "pointer",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                justifyContent: "center",
              }}
            >
              Edit Profile
            </button>
            <button
              onClick={onLogout}
              style={{
                width: "100%",
                padding: "12px",
                border: "none",
                background: `${THEME.SECONDARY}15`,
                color: THEME.SECONDARY,
                cursor: "pointer",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                justifyContent: "center",
              }}
            >
              Logout
            </button>
          </div>
        </aside>
      </>
    );
  }

  // Desktop - always visible
  return (
    <aside className={className} style={desktopStyles}>
      {staffUser && (
        <div
          style={{
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            borderBottom: "1px solid #e5e5e5",
          }}
        >
          <Avatar
            user={staffUser}
            name={staffUser.name || "Staff"}
            size={40}
            accent={THEME.SECONDARY}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 600,
                fontSize: "13px",
                color: THEME.SECONDARY,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                marginBottom: "2px",
              }}
            >
              {salonName || "Salon Name"}
            </div>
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
          </div>
        </div>
      )}
      <nav style={{ padding: "12px" }}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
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
              fontWeight: currentView === item.id ? 600 : 500,
              fontSize: "14px",
            }}
          >
            {item.icon}
            <span style={{ flex: 1, textAlign: "left" }}>{item.label}</span>
          </button>
        ))}
      </nav>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "12px",
          borderTop: "1px solid #e5e5e5",
        }}
      >
        <button
          onClick={onEditProfile}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "8px",
            border: "none",
            background: "#f3f4f6",
            color: "#374151",
            cursor: "pointer",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            justifyContent: "center",
          }}
        >
          Edit Profile
        </button>
        <button
          onClick={onLogout}
          style={{
            width: "100%",
            padding: "12px",
            border: "none",
            background: `${THEME.SECONDARY}15`,
            color: THEME.SECONDARY,
            cursor: "pointer",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            justifyContent: "center",
          }}
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default WorkerSidebar;
