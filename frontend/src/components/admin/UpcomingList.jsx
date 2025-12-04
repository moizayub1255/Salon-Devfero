import React, { useState, useMemo } from "react";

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

  const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

  // Get all appointments within the visible week as a flat list (previous UI)
  const weekAppointments = useMemo(() => {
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

  const handlePrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getBackgroundColor = (index) => {
    const colors = [
      "bg-blue-100 text-blue-700",
      "bg-purple-100 text-purple-700",
      "bg-pink-100 text-pink-700",
      "bg-indigo-100 text-indigo-700",
      "bg-rose-100 text-rose-700",
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 shadow-sm border border-gray-100 h-full w-full">
      {/* Date Navigation */}
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <button
            onClick={handlePrevWeek}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              ></path>
            </svg>
          </button>
          <div className="text-xs sm:text-sm font-semibold text-gray-800 text-center flex-1 truncate px-2">
            {weekDates[0].toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}{" "}
            -{" "}
            {weekDates[6].toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </div>
          <button
            onClick={handleNextWeek}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </button>
        </div>

        {/* Date Chips */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {weekDates.map((date, idx) => {
            const isToday =
              date.toLocaleDateString("en-US") ===
              new Date().toLocaleDateString("en-US");
            const day = date.getDate();

            return (
              <button
                key={idx}
                className={`py-2 sm:py-3 px-0.5 sm:px-2 rounded-lg sm:rounded-2xl text-xs sm:text-sm font-semibold transition-all text-center ${
                  isToday
                    ? "bg-gradient-to-br from-purple-300 to-purple-400 text-white shadow-md"
                    : "bg-purple-100 text-purple-700 hover:bg-purple-200"
                }`}
              >
                <div className="text-xs font-medium mb-0.5 sm:mb-1">
                  {dayLabels[idx]}
                </div>
                <div className="text-sm sm:text-lg font-bold">{day}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Appointments List (future bookings) */}
      <div className="border-t border-gray-100 pt-3 sm:pt-6">
        <h3 className="text-xs sm:text-sm font-bold text-gray-800 mb-3 sm:mb-4">
          Upcoming Appointments
        </h3>
        <div className="space-y-2 sm:space-y-3 max-h-64 sm:max-h-80 md:max-h-96 overflow-y-auto scroll-custom">
          {weekAppointments.length > 0 ? (
            weekAppointments.slice(0, 12).map((booking, idx) => (
              <div
                key={booking._id || booking.id || idx}
                className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                {/* Profile Avatar */}
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-xs font-bold flex-shrink-0 ${getBackgroundColor(
                    idx
                  )}`}
                >
                  {getInitials(booking.userName || booking.userId || "U")}
                </div>

                {/* Appointment Details */}
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-gray-800 truncate">
                    {booking.userName || booking.userId || "Guest"}
                  </div>
                  <div className="text-xs text-gray-600 truncate">
                    {booking.serviceName ||
                      booking.service ||
                      booking.title ||
                      "Service"}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5 sm:mt-1 flex items-center gap-1 truncate">
                    <span>📱</span>
                    <span className="truncate">
                      {booking.userInfo?.phone || booking.phone || "No phone"}
                    </span>
                  </div>
                </div>

                {/* Time and Price */}
                <div className="flex flex-col items-end gap-0.5 sm:gap-1 flex-shrink-0 text-right">
                  <div className="text-xs sm:text-xs font-semibold text-gray-800 whitespace-nowrap">
                    {booking.price
                      ? `${booking.price}`
                      : booking.userInfo?.phone
                      ? `$0`
                      : "—"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {(() => {
                      try {
                        const t = new Date(booking.startTime);
                        if (!isNaN(t))
                          return t.toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          });
                      } catch {}
                      return booking.timeSlot || "N/A";
                    })()}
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
