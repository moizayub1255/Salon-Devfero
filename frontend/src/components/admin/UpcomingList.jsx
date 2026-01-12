import React, { useState, useMemo, useRef } from "react";
import Avatar from "../Avatar";

const UpcomingList = ({ bookings = [] }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [rangeOption, setRangeOption] = useState("today");

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayLabelsShort = ["M", "T", "W", "T", "F", "S", "S"];

  // compute start-of-week (Monday) and the week's dates
  const weekDates = useMemo(() => {
    const dates = [];
    const today = new Date(currentDate);
    const currentDay = today.getDay();
    const diffFromMonday = (currentDay + 6) % 7;
    const monday = new Date(today);
    monday.setDate(today.getDate() - diffFromMonday);
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, [currentDate]);

  const touchStartX = useRef(null);
  const mouseStartX = useRef(null);
  const SWIPE_THRESHOLD = 50;

  const handleSwipeDelta = (deltaX) => {
    if (Math.abs(deltaX) < SWIPE_THRESHOLD) return;
    const dir = deltaX < 0 ? 1 : -1; // left swipe -> next day (+1), right swipe -> prev day (-1)

    if (selectedDate) {
      const nd = new Date(selectedDate);
      nd.setDate(nd.getDate() + dir);
      setSelectedDate(nd);
      setRangeOption("week");
      setCurrentDate(nd);
    } else {
      // shift current week by one day
      setCurrentDate(
        (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dir)
      );
    }
  };

  const resolveStart = (b) => {
    try {
      if (b.startTime) return new Date(b.startTime);
      if (b.date) {
        const d = new Date(b.date);
        if (!isNaN(d)) {
          const ds = d.toDateString();
          const rawTs = b.timeSlot || "00:00";
          const ts = String(rawTs).split("-")[0].trim();
          const dt = new Date(`${ds} ${ts}`);
          if (!isNaN(dt)) return dt;
        }
      }
    } catch (e) {}
    return new Date(b.createdAt || 0);
  };

  const weekAppointments = useMemo(() => {
    if (!weekDates.length) return [];
    const weekStart = new Date(weekDates[0]);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekDates[6]);
    weekEnd.setHours(23, 59, 59, 999);
    const exclude = new Set(["cancelled", "completed", "no-show"]);

    return (bookings || [])
      .filter((b) => {
        const status = String(b.status || "").toLowerCase();
        if (exclude.has(status)) return false;
        const st = resolveStart(b);
        return st >= weekStart && st <= weekEnd;
      })
      .sort((a, b) => {
        try {
          return resolveStart(a).getTime() - resolveStart(b).getTime();
        } catch (e) {
          return 0;
        }
      });
  }, [bookings, weekDates]);
  const displayedAppointments = useMemo(() => {
    const exclude = new Set(["cancelled", "completed", "no-show"]);

    const resolveCollection = (list) =>
      (list || [])
        .filter((b) => {
          const status = String(b.status || "").toLowerCase();
          if (exclude.has(status)) return false;
          return true;
        })
        .sort((a, b) => {
          try {
            const ta = resolveStart(a).getTime() || 0;
            const tb = resolveStart(b).getTime() || 0;
            return ta - tb; // ascending by start time
          } catch (e) {
            return 0;
          }
        });

    // Helper to get start of given date
    const dayRange = (date) => {
      const sd = new Date(date);
      sd.setHours(0, 0, 0, 0);
      const ed = new Date(sd);
      ed.setHours(23, 59, 59, 999);
      return { sd, ed };
    };

    if (rangeOption === "today") {
      const { sd, ed } = dayRange(new Date());
      return resolveCollection(bookings).filter((b) => {
        const st = resolveStart(b);
        return st >= sd && st <= ed;
      });
    }

    if (rangeOption === "tomorrow") {
      const t = new Date();
      t.setDate(t.getDate() + 1);
      const { sd, ed } = dayRange(t);
      return resolveCollection(bookings).filter((b) => {
        const st = resolveStart(b);
        return st >= sd && st <= ed;
      });
    }

    if (rangeOption === "month") {
      const now = new Date(currentDate || new Date());
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      return resolveCollection(bookings).filter((b) => {
        const st = resolveStart(b);
        return st >= monthStart && st < monthEnd;
      });
    }

    // default: week view
    let base = weekAppointments || [];
    if (!selectedDate) return resolveCollection(base);
    const { sd, ed } = dayRange(selectedDate);
    return (base || []).filter((b) => {
      const st = resolveStart(b);
      return st >= sd && st <= ed;
    });
  }, [selectedDate, weekAppointments, bookings, rangeOption, currentDate]);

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
    } catch (e) {}
    return b.timeSlot || "N/A";
  };

  const handleNavigate = (dir) => {
    // dir: -1 for previous, +1 for next
    const opt = rangeOption;
    if (opt === "today" || opt === "tomorrow") {
      setCurrentDate(
        (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dir)
      );
      if (selectedDate) {
        setSelectedDate((s) => {
          const nd = new Date(s);
          nd.setDate(nd.getDate() + dir);
          return nd;
        });
      }
      return;
    }

    if (opt === "week") {
      setCurrentDate(
        (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dir * 7)
      );
      if (selectedDate) {
        setSelectedDate((s) => {
          const nd = new Date(s);
          nd.setDate(nd.getDate() + dir * 7);
          return nd;
        });
      }
      return;
    }

    if (opt === "month") {
      setCurrentDate(
        (d) => new Date(d.getFullYear(), d.getMonth() + dir, d.getDate())
      );
      if (selectedDate) {
        setSelectedDate(
          (s) => new Date(s.getFullYear(), s.getMonth() + dir, s.getDate())
        );
      }
      return;
    }
  };

  return (
    <div className="mb-8 appointments-panel bg-white rounded-xl p-5 sm:p-6 md:p-7 w-full min-h-[360px] elev-3 shadow-lg">
      <div className="flex items-center justify-between mb-4 sm:mb-5 md:mb-6 pb-4 sm:pb-5 md:pb-6">
        <div className="flex items-center justify-between w-full">
          <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-900">
            Appointments
          </h3>

          <select
            value={rangeOption}
            onChange={(e) => {
              const v = e.target.value;
              setRangeOption(v);
              setSelectedDate(null);
            }}
            className="text-sm px-4 py-2.5 w-28 rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 appearance-none bg-no-repeat font-medium cursor-pointer hover:border-gray-300"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundPosition: "right 10px center",
              backgroundSize: "16px",
              paddingRight: "32px",
              focusRing: "2px solid var(--brand-light)",
            }}
            title="Filter range"
            aria-label="Filter appointments range"
          >
            <option value="today">Today</option>
            <option value="tomorrow">Tomorrow</option>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
          </select>
        </div>

        <div />
      </div>

      <div className="flex items-center justify-between mb-4 sm:mb-5">
        <button
          aria-label="Previous"
          title="Previous"
          onClick={() => handleNavigate(-1)}
          className="p-2.5 sm:p-3 rounded-full hover:bg-gray-100 text-gray-600 transition-colors focus:outline-none"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="text-sm text-gray-600 font-medium">
          {rangeOption === "today" &&
            new Date(currentDate).toLocaleDateString()}
          {rangeOption === "tomorrow" &&
            new Date(
              new Date().getFullYear(),
              new Date().getMonth(),
              new Date().getDate() + 1
            ).toLocaleDateString()}
          {rangeOption === "month" &&
            new Date(currentDate).toLocaleString("en-US", {
              month: "long",
              year: "numeric",
            })}
          {rangeOption === "week" &&
            weekDates &&
            weekDates[0] &&
            `Week of ${weekDates[0].toLocaleDateString()}`}
        </div>

        <button
          aria-label="Next"
          title="Next"
          onClick={() => handleNavigate(1)}
          className="p-2.5 sm:p-3 rounded-full hover:bg-gray-100 text-gray-600 transition-colors focus:outline-none"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div
        className="flex gap-2 mb-5 sm:mb-6 overflow-x-auto lg:grid lg:grid-cols-7 lg:overflow-visible"
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const endX = e.changedTouches[0].clientX;
          const delta = endX - (touchStartX.current || 0);
          handleSwipeDelta(delta);
          touchStartX.current = null;
        }}
        onMouseDown={(e) => (mouseStartX.current = e.clientX)}
        onMouseUp={(e) => {
          if (mouseStartX.current == null) return;
          const delta = e.clientX - mouseStartX.current;
          handleSwipeDelta(delta);
          mouseStartX.current = null;
        }}
      >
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
                const ds = date.toDateString();
                if (
                  selectedDate &&
                  new Date(selectedDate).toDateString() === ds
                ) {
                  setSelectedDate(null);
                } else {
                  setSelectedDate(date);
                  setRangeOption("week");
                  setCurrentDate(date);
                }
              }}
              className={`flex-shrink-0 text-center p-2 sm:p-2.5 rounded-lg transition-all min-w-[56px] font-medium ${
                isSelected
                  ? "text-white shadow-md z-10"
                  : "bg-transparent text-gray-800 hover:bg-gray-50"
              }`}
              style={{
                ...(isSelected
                  ? {
                      background: "linear-gradient(135deg, #e993ae, #d43365)",
                      borderColor: "transparent",
                      boxShadow: "0 4px 12px rgba(212, 51, 101, 0.3)",
                    }
                  : {}),
                position: "relative",
              }}
            >
              <div className="text-[10px] sm:text-xs font-semibold mb-1">
                <span className="lg:hidden">{dayLabelsShort[idx]}</span>
                <span className="hidden lg:inline">{dayLabels[idx]}</span>
              </div>
              <div className="text-xs sm:text-sm font-bold">{day}</div>
              <div className="hidden sm:block lg:hidden text-[10px] mt-1 text-gray-600">
                {monthLetter}
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-0 sm:space-y-1 md:space-y-2 max-h-96 overflow-y-auto scroll-custom hide-scrollbar">
        {displayedAppointments && displayedAppointments.length > 0 ? (
          displayedAppointments.map((booking, idx) => {
            // Determine if this is a guest booking (no userId means guest)
            const isGuest = !booking.userId;

            // Resolve display name
            let displayName = "Guest";
            if (isGuest) {
              // For guests: use booking.name (provided at booking time)
              displayName = booking.name || "Guest";
            } else {
              // For logged-in users: use userInfo.name (fetched by AdminDashboard)
              if (booking.userInfo?.name) {
                displayName = booking.userInfo.name;
              } else if (booking.userName) {
                displayName = booking.userName;
              }
            }

            // Get service name from backend enrichment
            // serviceName is set by booking controller from Service model
            const svcLabel =
              booking.serviceName || booking.service || booking.title || "";

            return (
              <div
                key={booking._id || booking.id || idx}
                className={`flex items-center gap-3 sm:gap-4 py-3 ${
                  (booking._id || booking.id) === newestBookingId
                    ? "card rounded-md elev-3 shadow-lg"
                    : ""
                }`}
              >
                <Avatar
                  user={{
                    name: displayName || "Guest",
                    profileImage: booking.userInfo?.profileImage || null,
                  }}
                  size="md"
                  className="flex-shrink-0"
                  square={true}
                  accent="#D43365"
                />

                <div className="flex-1 min-w-0">
                  <div className="text-sm sm:text-base font-bold text-gray-900 truncate">
                    {displayName}
                    {isGuest && displayName !== "Guest" && (
                      <span className="ml-2 text-xs inline-flex items-center px-2 py-0.5 rounded bg-card-alt text-gray-300 font-medium">
                        Guest
                      </span>
                    )}
                  </div>
                  <div
                    className="text-xs sm:text-sm font-semibold truncate mt-0.5"
                    style={{ color: "var(--brand)" }}
                  >
                    {svcLabel}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <span className="font-medium">📱</span>
                    <span className="truncate">
                      {booking.userInfo?.phone || booking.phone || "No phone"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 flex-shrink-0 text-right">
                  <div
                    className="text-sm sm:text-base font-bold whitespace-nowrap"
                    style={{ color: "var(--brand)" }}
                  >
                    {getPrice(booking)}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500">
                    {getTime(booking)}
                  </div>
                </div>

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
            );
          })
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
