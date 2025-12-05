import React, { useState, useMemo } from "react";
import Avatar from "../Avatar";

const UpcomingList = ({ bookings = [] }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Get dates for the current week
  const weekDates = useMemo(() => {
    const dates = [];
    const today = new Date(currentDate);
    const currentDay = today.getDay(); // 0 = Sunday

    // Calculate Monday of the current week
    const monday = new Date(today);
    monday.setDate(today.getDate() - currentDay + 1);

    // Get all 7 days starting from Monday
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      dates.push(date);
    }

    return dates;
  }, [currentDate]);

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Filter bookings to current visible week
  const weekAppointments = useMemo(() => {
    if (!weekDates.length) return [];
    const weekStart = new Date(weekDates[0]);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekDates[6]);
    weekEnd.setHours(23, 59, 59, 999);

    const resolveStart = (b) => {
      try {
        if (b.startTime) return new Date(b.startTime);
        if (b.date) {
          const d = new Date(b.date);
          if (!isNaN(d)) {
            const ds = d.toDateString();
            const ts = b.timeSlot || "00:00";
            const dt = new Date(`${ds} ${ts}`);
            if (!isNaN(dt)) return dt;
          }
        }
      } catch {}
      return new Date(b.createdAt || 0);
    };

    const exclude = new Set(["cancelled", "completed", "no-show"]);

    return (bookings || [])
      .filter((b) => {
        const status = String(b.status || "").toLowerCase();
        if (exclude.has(status)) return false;
        const st = resolveStart(b);
        return st >= weekStart && st <= weekEnd;
      })
      .sort((a, b) => resolveStart(a) - resolveStart(b));
  }, [bookings, weekDates]);

  const getPrice = (b) => {
    const p = parseFloat(b.price || b.amount || b.total);
    if (!isNaN(p) && p > 0) return `$${p.toFixed(2)}`;
    return b.userInfo?.phone ? "$0.00" : "—";
  };

  const getTime = (b) => {
    try {
      const t = new Date(b.startTime);
      if (!isNaN(t))
        return t.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
    } catch {}
    return b.timeSlot || "N/A";
  };

  return (
    <div className="appointments-panel h-full w-full ">
      {/* Header */}
      <div className="panel-header">
        <h3 className="text-base sm:text-lg font-bold text-gray-800">
          Appointments
        </h3>
        <div className="flex items-center gap-2">
          <button
            aria-label="Previous week"
            onClick={() =>
              setCurrentDate(
                (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7)
              )
            }
            className="p-2 rounded-md hover:bg-gray-100 text-gray-600"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            aria-label="Next week"
            onClick={() =>
              setCurrentDate(
                (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)
              )
            }
            className="p-2 rounded-md hover:bg-gray-100 text-gray-600"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Day chips */}
      <div className="days mb-3">
        {weekDates.map((date, idx) => {
          const isToday =
            date.toLocaleDateString("en-US") ===
            new Date().toLocaleDateString("en-US");
          const day = date.getDate();
          return (
            <div key={idx} className={`day ${isToday ? "active" : ""} w-10`}>
              <div className="text-[10px] sm:text-xs font-semibold mb-0.5">
                {dayLabels[idx]}
              </div>
              <div className="text-sm sm:text-base font-bold ">{day}</div>
            </div>
          );
        })}
      </div>

      {/* Appointments List */}
      <div className="border-t border-gray-200 pt-3 sm:pt-4">
        <div className="space-y-2 sm:space-y-3 max-h-64 sm:max-h-80 md:max-h-96 overflow-y-auto scroll-custom">
          {weekAppointments.length > 0 ? (
            weekAppointments.slice(0, 12).map((booking, idx) => (
              <div
                key={booking._id || booking.id || idx}
                className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <Avatar
                  user={{
                    name: booking.userName || booking.userId || "U",
                    profileImage: booking.userInfo?.profileImage || null,
                  }}
                  size="md"
                  className="flex-shrink-0"
                  square={true}
                  accent="#ef4444"
                />

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-900 truncate">
                    {booking.userName || booking.userId || "Guest"}
                  </div>
                  <div className="text-xs text-[#ff3d3d] font-semibold truncate">
                    {booking.serviceName ||
                      booking.service ||
                      booking.title ||
                      "Service"}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1 truncate">
                    <span>📱</span>
                    <span className="truncate">
                      {booking.userInfo?.phone || booking.phone || "No phone"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-0.5 flex-shrink-0 text-right">
                  <div className="text-sm font-bold text-[#ff3d3d] whitespace-nowrap">
                    {getPrice(booking)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {getTime(booking)}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 sm:py-8 text-gray-400 text-xs sm:text-sm">
              No upcoming appointments
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UpcomingList;
