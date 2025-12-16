import React, { useState, useMemo } from "react";
import Avatar from "../Avatar";

const UpcomingList = ({ bookings = [] }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  // Get dates for the current week
  const weekDates = useMemo(() => {
    const dates = [];
    const today = new Date(currentDate);
    const currentDay = today.getDay(); // 0 = Sunday

    // Calculate Monday of the current week robustly (works when today is Sunday)
    const diffFromMonday = (currentDay + 6) % 7; // 0 => Monday, 6 => Sunday
    const monday = new Date(today);
    monday.setDate(today.getDate() - diffFromMonday);

    // Get all 7 days starting from Monday
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      dates.push(date);
    }

    return dates;
  }, [currentDate]);

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Filter bookings to current visible week AND include recent bookings (last 30 days as fallback)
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

    // Filter: show bookings within the current week OR recently created (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return (bookings || [])
      .filter((b) => {
        const status = String(b.status || "").toLowerCase();
        if (exclude.has(status)) return false;
        const st = resolveStart(b);
        // Include if: within week range OR created within last 30 days
        const inWeek = st >= weekStart && st <= weekEnd;
        const recentlyCreated = new Date(b.createdAt || 0) >= thirtyDaysAgo;
        return inWeek || recentlyCreated;
      })
      .sort((a, b) => {
        // Sort by creation date descending (newest first) to show latest bookings prominently
        const aCreated = new Date(a.createdAt || 0).getTime();
        const bCreated = new Date(b.createdAt || 0).getTime();
        return bCreated - aCreated;
      });
  }, [bookings, weekDates]);

  // Appointments to display depending on selectedDate (null = whole week)
  const displayedAppointments = useMemo(() => {
    if (!selectedDate) return weekAppointments;
    const sd = new Date(selectedDate);
    sd.setHours(0, 0, 0, 0);
    const ed = new Date(sd);
    ed.setHours(23, 59, 59, 999);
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
    return (bookings || [])
      .filter((b) => {
        const st = resolveStart(b);
        return st >= sd && st <= ed;
      })
      .sort((a, b) => {
        // Sort by creation date descending (newest first)
        const aCreated = new Date(a.createdAt || 0).getTime();
        const bCreated = new Date(b.createdAt || 0).getTime();
        return bCreated - aCreated;
      });
  }, [selectedDate, weekAppointments, bookings]);

  // ID of most recently created booking in the displayed list (for highlight)
  const newestBookingId = useMemo(() => {
    try {
      if (!displayedAppointments || !displayedAppointments.length) return null;
      let max = -Infinity;
      let id = null;
      displayedAppointments.forEach((b) => {
        const t =
          new Date(b.createdAt || b._doc?.createdAt || 0).getTime() || 0;
        if (t > max) {
          max = t;
          id = b._id || b.id || null;
        }
      });
      return id;
    } catch (e) {
      return null;
    }
  }, [displayedAppointments]);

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
    <div className="appointments-panel bg-purple-50 rounded-xl p-5 sm:p-6 md:p-7 shadow-sm w-full min-h-[360px]">
      {/* Header with title and navigation */}
      <div className="flex items-center justify-between mb-4 sm:mb-5 md:mb-6 pb-4 sm:pb-5 md:pb-6">
        <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-900">
          Appointments
        </h3>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            aria-label="Previous week"
            onClick={() =>
              setCurrentDate(
                (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7)
              )
            }
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
            title="Previous week"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            aria-label="Next week"
            onClick={() =>
              setCurrentDate(
                (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)
              )
            }
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
            title="Next week"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day chips with better styling */}
      <div className="flex gap-2 mb-5 sm:mb-6 overflow-x-auto lg:grid lg:grid-cols-7 lg:overflow-visible">
        {weekDates.map((date, idx) => {
          const isToday =
            date.toLocaleDateString("en-US") ===
            new Date().toLocaleDateString("en-US");
          const isSelected = selectedDate
            ? new Date(selectedDate).toDateString() === date.toDateString()
            : false;
          const day = date.getDate();
          const monthShort = date.toLocaleString("en-US", { month: "short" });
          const monthLetter = monthShort ? monthShort.charAt(0) : "";
          return (
            <button
              key={idx}
              onClick={() => {
                // toggle selection for this date
                const ds = date.toDateString();
                if (
                  selectedDate &&
                  new Date(selectedDate).toDateString() === ds
                ) {
                  setSelectedDate(null);
                } else setSelectedDate(date);
              }}
              className={`flex-shrink-0 text-center p-2 sm:p-2.5 rounded-lg transition-all min-w-[56px] ${
                isToday || isSelected
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-white/60 text-gray-800 hover:brightness-95"
              }`}
            >
              <div className="text-[10px] sm:text-xs font-semibold mb-1">
                {dayLabels[idx]}
              </div>
              <div className="text-xs sm:text-sm font-bold">{day}</div>
              {/* month first letter on small and md screens, hidden on mobile(xs) and lg+ */}
              <div className="hidden sm:block lg:hidden text-[10px] mt-1 text-gray-600">
                {monthLetter}
              </div>
            </button>
          );
        })}
      </div>

      {/* Appointments List with card layout */}
      <div className="space-y-0 sm:space-y-1 md:space-y-2 max-h-96 overflow-y-auto scroll-custom">
        {displayedAppointments.length > 0 ? (
          displayedAppointments.map((booking, idx) => (
            <div
              key={booking._id || booking.id || idx}
              className={`flex items-center gap-3 sm:gap-4 py-3 ${
                (booking._id || booking.id) === newestBookingId
                  ? "bg-white/80 rounded-md shadow-sm"
                  : ""
              }`}
            >
              {/* Avatar */}
              <Avatar
                user={{
                  name: booking.userName || booking.userId || "U",
                  profileImage: booking.userInfo?.profileImage || null,
                }}
                size="md"
                className="flex-shrink-0"
                square={true}
                accent="#732E9B"
              />

              {/* Booking Details */}
              <div className="flex-1 min-w-0">
                <div className="text-sm sm:text-base font-bold text-gray-900 truncate">
                  {booking.userName || booking.userId || "Guest"}
                </div>
                <div className="text-xs sm:text-sm text-purple-600 font-semibold truncate mt-0.5">
                  {booking.serviceName ||
                    booking.service ||
                    booking.title ||
                    "Service"}
                </div>
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <span className="font-medium">📱</span>
                  <span className="truncate">
                    {booking.userInfo?.phone || booking.phone || "No phone"}
                  </span>
                </div>
              </div>

              {/* Price and Time */}
              <div className="flex flex-col items-end gap-1 flex-shrink-0 text-right">
                <div className="text-sm sm:text-base font-bold text-purple-600 whitespace-nowrap">
                  {getPrice(booking)}
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  {getTime(booking)}
                </div>
              </div>

              {/* More options button */}
              <button className="p-1.5 sm:p-2 rounded-lg text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="5" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="12" cy="19" r="2" />
                </svg>
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-8 sm:py-10 text-gray-400 text-sm sm:text-base">
            <svg
              className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p>No upcoming appointments</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpcomingList;
