import React from "react";
import AdminHeader from "./AdminHeader";
import AdminOverview from "./AdminOverview";

const AdminIndex = ({
  adminUser,
  onLogout,
  leaveRequests,
  stats,
  summaries,
  bookings,
  chartBookings,
  ...rest
}) => {
  return (
    <div className="admin-page px-4 py-6 sm:px-6 lg:px-8">
      <AdminHeader
        adminUser={adminUser}
        onLogout={onLogout}
        leaveRequests={leaveRequests}
      />

      <main className="mt-6">
        <AdminOverview
          stats={stats}
          summaries={summaries}
          bookings={bookings}
          chartBookings={chartBookings}
        />
      </main>
    </div>
  );
};

export default AdminIndex;
