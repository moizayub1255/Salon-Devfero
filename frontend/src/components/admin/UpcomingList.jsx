import React from "react";

const UpcomingList = ({ bookings = [] }) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Upcoming Appointments
        </h3>
        <div className="text-sm text-gray-500">This week</div>
      </div>
      <div className="flex flex-col gap-3">
        {bookings.slice(0, 6).map((b) => (
          <div
            key={b._id || b.id || Math.random()}
            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
          >
            <div className="w-12 h-12 rounded-md bg-gradient-to-br from-indigo-100 to-pink-100 flex items-center justify-center text-indigo-600 font-semibold">
              {(b.userName || "G").charAt(0)}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-800">
                {b.userName || b.userId || "Guest"}
              </div>
              <div className="text-xs text-gray-500">
                {b.serviceName || b.service || b.title || ""}
              </div>
            </div>
            <div className="text-sm text-gray-700">
              {new Date(
                b.startTime || b.createdAt || Date.now()
              ).toLocaleString()}
            </div>
          </div>
        ))}
        {!bookings.length && (
          <div className="text-sm text-gray-400">No appointments scheduled</div>
        )}
      </div>
    </div>
  );
};

export default UpcomingList;
