import React from "react";
import { THEME } from "../../config/theme";

const TimePeriodFilter = ({ period, onChange, label = "Time Period" }) => {
  const periods = [
    { value: "day", label: "Daily" },
    { value: "month", label: "Monthly" },
    { value: "year", label: "Yearly" },
  ];

  return (
    <div className="flex items-center gap-4">
      {label && (
        <label className="text-sm font-medium text-gray-700">{label}</label>
      )}
      <div className="flex gap-2">
        {periods.map((p) => (
          <button
            key={p.value}
            onClick={() => onChange(p.value)}
            style={{
              background:
                period === p.value
                  ? `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`
                  : "transparent",
              borderColor: period === p.value ? THEME.SECONDARY : "#ccc",
              color: period === p.value ? "white" : "#333",
            }}
            className="px-4 py-2 rounded-lg border-2 font-medium text-sm transition-all duration-200 cursor-pointer hover:opacity-80"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TimePeriodFilter;
