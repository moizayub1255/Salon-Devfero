import React from "react";
import Sidebar from "./Sidebar";
import TopNav from "../components/admin/TopNav";

/**
 * AdminLayout: Unified layout wrapper for all admin pages
 * Handles sidebar, topnav, and proper spacing
 */
const AdminLayout = ({
  title = "Admin",
  children,
  mobileOpen = false,
  setMobileOpen = () => {},
  adminUser = null,
  onLogout = null,
  leaveRequests = undefined,
  onViewAllLeave = undefined,
  onApproveLeave = undefined,
  onRejectLeave = undefined,
  onRequestRejectWithReason = undefined,
}) => {
  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
    } catch (e) {}
    window.location.href = "/signin";
  };

  return (
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        adminUser={adminUser}
      />

      {/* Top Navigation Bar */}
      <TopNav
        title={title}
        mobileMenuOpen={mobileOpen}
        setMobileMenuOpen={setMobileOpen}
        adminUser={adminUser}
        onLogout={onLogout || handleLogout}
        leaveRequests={leaveRequests}
        onViewAllLeave={onViewAllLeave}
        onApproveLeave={onApproveLeave}
        onRejectLeave={onRejectLeave}
        onRequestRejectWithReason={onRequestRejectWithReason}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="pt-100 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
