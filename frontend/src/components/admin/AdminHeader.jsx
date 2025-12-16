import React from "react";
import TopNav from "./TopNav";
import LeaveNotificationDropdown from "./LeaveNotificationDropdown";

const AdminHeader = ({ adminUser, onLogout, leaveRequests, ...rest }) => {
  return (
    <div className="w-full">
      <TopNav
        adminUser={adminUser}
        onLogout={onLogout}
        leaveRequests={leaveRequests}
        {...rest}
      />

      {/* Secondary compact leave dropdown (kept available) */}
      <div className="hidden md:block mt-2 ml-auto w-fit">
        <LeaveNotificationDropdown leaveRequests={leaveRequests} />
      </div>
    </div>
  );
};

export default AdminHeader;
