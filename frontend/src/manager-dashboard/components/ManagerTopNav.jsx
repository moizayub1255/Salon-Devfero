import React from "react";
import { THEME } from "../../config/theme";
import UserDropdown from "../../components/UserDropdown";

const ManagerTopNav = ({ managerUser, sidebarOpen, sidebarToggle, onLogout }) => {
  const isMobile = window.innerWidth < 1024;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: isMobile ? 0 : "260px",
        right: 0,
        height: isMobile ? "56px" : "64px",
        backgroundColor: THEME.BG_PRIMARY,
        borderBottom: `1px solid #e5e5e5`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingRight: "24px",
        zIndex: 30,
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
        transition: "left 0.3s ease",
      }}
    >
      {/* Left - Welcome / Title */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          paddingLeft: "16px",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: isMobile ? "16px" : "18px",
            fontWeight: 600,
            color: "#1F2937",
          }}
        >
          Welcome, {managerUser?.name?.split(" ")[0] || "Manager"}!
        </h2>
      </div>

      {/* Right - User Dropdown */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
        }}
      >
        {managerUser && (
          <UserDropdown 
            user={managerUser} 
            onLogout={onLogout}
          />
        )}
      </div>
    </div>
  );
};

export default ManagerTopNav;
