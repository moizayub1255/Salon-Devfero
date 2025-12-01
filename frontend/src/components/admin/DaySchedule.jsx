import React from "react";

const colors = [
  "bg-emerald-100",
  "bg-indigo-100",
  "bg-rose-100",
  "bg-yellow-100",
  "bg-blue-100",
  "bg-pink-100",
];

const formatTime = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
};

const DaySchedule = ({ bookings = [] }) => {
  // Build simple timeslots grouped by hour
  const slots = bookings.slice(0, 12).map((b, i) => ({
    id: b._id || b.id || i,
    title: b.serviceName || b.service || "Service",
    name: b.userName || b.userId || "Guest",
    time: formatTime(b.startTime || b.createdAt || Date.now()),
    color: colors[i % colors.length],
  }));

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Day Schedule</h3>
        <div className="text-sm text-gray-500">Today</div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {slots.map((s) => (
          <div
            key={s.id}
            className={`p-3 rounded-lg flex items-center justify-between ${s.color}`}
          >
            <div>
              <div className="text-sm font-medium text-gray-800">{s.title}</div>
              <div className="text-xs text-gray-600">{s.name}</div>
            </div>
            <div className="text-xs text-gray-700">{s.time}</div>
          </div>
        ))}
        {!slots.length && (
          <div className="text-sm text-gray-400">No bookings today</div>
        )}
      </div>
    </div>
  );
};

export default DaySchedule;
