/** @jsxImportSource react */
import React from "react";
import { format, addMonths, subMonths } from "date-fns";

const CalendarMini = ({ selectedDate, onDateSelect }) => {
  const [currentMonth, setCurrentMonth] = React.useState(
    selectedDate ? new Date(selectedDate) : new Date(),
  );

  const startOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1,
  );
  const endOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0,
  );

  const days = [];
  for (let d = startOfMonth.getDate(); d <= endOfMonth.getDate(); d++) {
    days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
  }

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  return (
    <div className="calendar-mini card rounded-xl shadow-sm border border-gray-200 p-2 mb-4">
      <div className="flex items-center justify-between mb-2">
        <button onClick={handlePrevMonth}>&lt;</button>
        <span className="font-bold">{format(currentMonth, "MMMM yyyy")}</span>
        <button onClick={handleNextMonth}>&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="font-semibold text-center">
            {day}
          </div>
        ))}
        {Array(startOfMonth.getDay())
          .fill(null)
          .map((_, idx) => (
            <div key={"empty-" + idx}></div>
          ))}
        {days.map((day) => (
          <button
            key={day.toISOString()}
            className={`w-7 h-7 rounded-full text-center ${
              format(day, "yyyy-MM-dd") ===
              format(selectedDate || new Date(), "yyyy-MM-dd")
                ? "bg-pink-500 text-white"
                : "hover:bg-gray-200"
            }`}
            onClick={() => onDateSelect(day)}
          >
            {day.getDate()}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CalendarMini;
