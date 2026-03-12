import React from "react";
import { THEME } from "../../config/theme";
import Avatar from "../../components/Avatar";

const WorkerTopNav = ({ staffUser, onMenuToggle, isMobileOpen, isMobile }) => {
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
        transition: "left 0.3s ease, height 0.3s ease",
      }}
    >
      {/* Mobile Menu Button - Always visible for testing */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          paddingLeft: "16px",
        }}
      >
        {/* <button
          onClick={onMenuToggle}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "8px",
            fontSize: "20px",
            color: "#1F2937",
          }}
          aria-label="Toggle menu"
        >
          {isMobileOpen ? (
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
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
              />
            </svg>
          )}
        </button> */}
        <h2
          style={{
            margin: 0,
            fontSize: isMobile ? "16px" : "18px",
            fontWeight: 600,
            color: "#1F2937",
          }}
        >
          Welcome back, {staffUser?.name?.split(" ")[0] || "Staff"}!
        </h2>
      </div>

      {/* User Info */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            paddingRight: "16px",
            borderRight: `1px solid ${THEME.SECONDARY}20`,
          }}
        >
          <div
            style={{
              textAlign: "right",
            }}
            className="worker-user-info"
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: "14px",
                color: "#1F2937",
              }}
            >
              {staffUser?.name || "Staff Member"}
            </div>
            <div
              style={{
                fontSize: "12px",
                color: "#6B7280",
              }}
            >
              {staffUser?.role || "Staff"}
            </div>
          </div>
          <Avatar
            user={staffUser}
            name={staffUser?.name || "Staff"}
            size={36}
            accent={THEME.SECONDARY}
          />
        </div>
      </div>
    </div>
  );
};

export default WorkerTopNav;
