import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/Toast";
import Avatar from "../../components/Avatar";
import { THEME } from "../../config/theme";

const ManagerTopNav = ({
  managerUser,
  sidebarOpen,
  sidebarToggle,
  onLogout,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = () => {
    localStorage.removeItem("user");
    try {
      window.dispatchEvent(new Event("userChanged"));
    } catch (e) {
      console.warn("Could not dispatch userChanged event", e);
    }
    toast.push("Logged out successfully", "success");
    navigate("/");
    setIsOpen(false);
    onLogout?.();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "70px",
        backgroundColor: "white",
        borderBottom: "1px solid #e5e5e5",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingRight: "24px",
        paddingLeft: "24px",
        zIndex: 35,
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* Left - Welcome / Title */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <h2
          style={{
            margin: 0,
            fontSize: "20px",
            fontWeight: 600,
            color: "#1F2937",
          }}
        >
          Welcome, {managerUser?.name?.split(" ")[0] || "Manager"}!
        </h2>
      </div>

      {/* Right - Avatar Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "8px 12px",
            borderRadius: "8px",
            transition: "background-color 0.2s",
          }}
          onMouseEnter={(e) => (e.target.style.backgroundColor = "#f3f4f6")}
          onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
        >
          <Avatar user={managerUser} size="md" />
          <div style={{ textAlign: "left", minWidth: "120px" }}>
            <div
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: "#1F2937",
                margin: 0,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {managerUser?.name || "Manager"}
            </div>
            <div
              style={{
                fontSize: "12px",
                color: "#6B7280",
                margin: 0,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {managerUser?.email || "email@example.com"}
            </div>
          </div>
          <svg
            className={`transition-transform duration-300`}
            style={{
              width: "16px",
              height: "16px",
              transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
              color: "#6B7280",
            }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div
            style={{
              position: "absolute",
              right: 0,
              top: "calc(100% + 8px)",
              width: "280px",
              backgroundColor: "white",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              zIndex: 50,
              overflow: "hidden",
              animation: "fadeIn 0.2s ease",
            }}
          >
            {/* Profile Info Header */}
            <div
              style={{
                padding: "16px",
                borderBottom: "1px solid #e5e7eb",
                backgroundColor: "#f9fafb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <Avatar user={managerUser} size="md" />
                <div>
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#1F2937",
                      margin: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {managerUser?.name || "Manager"}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#6B7280",
                      margin: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {managerUser?.email || "email@example.com"}
                  </div>
                </div>
              </div>
            </div>

            {/* Sign Out Button */}
            <button
              onClick={handleLogout}
              style={{
                width: "100%",
                padding: "12px 16px",
                border: "none",
                background: "none",
                cursor: "pointer",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                fontSize: "14px",
                color: "#1F2937",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "#f3f4f6")}
              onMouseLeave={(e) =>
                (e.target.style.backgroundColor = "transparent")
              }
            >
              <svg
                style={{ width: "18px", height: "18px", color: THEME.PRIMARY }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Sign Out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerTopNav;
