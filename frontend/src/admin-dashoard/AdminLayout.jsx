import React, { useState } from "react";
import Sidebar from "./Sidebar";
import TopNav from "../components/admin/TopNav";
import EditProfileModal from "./components/EditProfileModal";
import { clearLocalUser } from "../utils/auth";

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
  const [showEditProfile, setShowEditProfile] = useState(false);

  const resolvedAdminUser = React.useMemo(() => {
    if (adminUser) return adminUser;
    try {
      const stored = localStorage.getItem("user");
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      return parsed?.user || parsed || null;
    } catch (e) {
      return null;
    }
  }, [adminUser]);

  const handleLogout = () => {
    clearLocalUser();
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
        adminUser={resolvedAdminUser}
        onEditProfile={() => setShowEditProfile(true)}
      />

      {/* Top Navigation Bar */}
      <TopNav
        title={title}
        mobileMenuOpen={mobileOpen}
        setMobileMenuOpen={setMobileOpen}
        adminUser={resolvedAdminUser}
        onLogout={onLogout || handleLogout}
        leaveRequests={leaveRequests}
        onViewAllLeave={onViewAllLeave}
        onApproveLeave={onApproveLeave}
        onRejectLeave={onRejectLeave}
        onRequestRejectWithReason={onRequestRejectWithReason}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="pt-4 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={resolvedAdminUser}
      />
    </div>
  );
};

export default AdminLayout;
