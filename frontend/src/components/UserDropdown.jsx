import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useClerk } from "@clerk/react";
import { useToast } from "./Toast";
import Avatar from "./Avatar";
import { THEME } from "../config/theme";

const UserDropdown = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { signOut } = useClerk();

  const handleLogout = async () => {
    try {
      // Clear local data first
      localStorage.removeItem("user");

      // Notify app that the user changed (logged out)
      try {
        window.dispatchEvent(new Event("userChanged"));
      } catch (e) {
        console.warn("Could not dispatch userChanged event", e);
      }

      toast.push("Signed out successfully!", "success");
      setIsOpen(false);

      // Small delay to let toast show, then sign out from Clerk
      setTimeout(async () => {
        try {
          await signOut({ redirectUrl: "/" });
        } catch (error) {
          console.error("Error signing out from Clerk:", error);
          // If Clerk fails, just navigate manually
          navigate("/");
        }
      }, 500);
    } catch (error) {
      console.error("Logout error:", error);
      toast.push("Error logging out", "error");
    }
  };

  const handleDashboard = () => {
    if (!user || !user.role) {
      navigate("/");
      setIsOpen(false);
      return;
    }

    const role = (user.role || "").toLowerCase();
    const path =
      role === "admin"
        ? "/admin"
        : role === "staff"
          ? "/worker-dashboard"
          : role === "manager"
            ? "/manager-dashboard"
            : "/user-dashboard";
    navigate(path);
    setIsOpen(false);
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

  const displayName = user?.name || "User";
  const role = (user?.role || "").toLowerCase();

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{ color: THEME.PRIMARY }}
        className="flex items-center space-x-2 text-[#3D3D3D] transition-colors duration-300"
      >
        <Avatar user={user} size="md" className="hover:opacity-80" />
        <span className="font-medium hidden sm:inline">{displayName}</span>
        <svg
          className={`w-4 h-4 transition-transform duration-300 hidden sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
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

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg py-2 z-50 border border-gray-200">
          {/* Profile header with name and email */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="font-semibold text-[#3D3D3D] text-sm mb-1 truncate">
              {user?.name || "User"}
            </div>
            <div className="text-xs text-gray-500 truncate">
              {user?.email || "email@example.com"}
            </div>
          </div>
          <button
            onClick={handleDashboard}
            style={{ color: THEME.PRIMARY }}
            className="w-full text-left px-4 py-2 text-sm text-[#3D3D3D] transition-colors duration-200 hover:bg-gray-50"
          >
            {role === "admin"
              ? "Admin Dashboard"
              : role === "staff"
                ? "Worker Dashboard"
                : role === "manager"
                  ? "Manager Dashboard"
                  : "Dashboard"}
          </button>
          <button
            onClick={handleLogout}
            style={{ color: THEME.PRIMARY }}
            className="w-full text-left px-4 py-2 text-sm text-[#3D3D3D] transition-colors duration-200 hover:bg-gray-50"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
