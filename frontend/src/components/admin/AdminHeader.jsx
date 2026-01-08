import React from "react";
import TopNav from "./TopNav";
import LeaveNotificationDropdown from "./LeaveNotificationDropdown";

const AdminHeader = ({ adminUser, onLogout, leaveRequests, ...rest }) => {
  return (
    <div className="w-full">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
        <TopNav
          adminUser={adminUser}
          onLogout={onLogout}
          leaveRequests={leaveRequests}
          mobileMenuOpen={rest.mobileMenuOpen}
          setMobileMenuOpen={rest.setMobileMenuOpen}
          {...rest}
        />
      </div>

      {/* Secondary compact leave dropdown (kept available) */}
      <div className="hidden md:block mt-2 ml-auto w-fit">
        <LeaveNotificationDropdown leaveRequests={leaveRequests} />
      </div>
    </div>
  );
};

export default AdminHeader;
