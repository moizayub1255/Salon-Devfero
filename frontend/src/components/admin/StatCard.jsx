import React from "react";

// Red overview stat card matching the provided design
const StatCard = ({ title, value, change }) => {
  return (
    <div
      className="rounded-2xl p-6"
      style={{
        background: "#732E9B",
        color: "#fff",
        boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      }}
    >
      <div className="relative z-10">
        <div className="text-4xl sm:text-5xl font-extrabold leading-none">
          {value}
        </div>
        <div className="mt-2 text-sm sm:text-base font-semibold opacity-95">
          {title}
        </div>
        {change ? (
          <div className="mt-1 text-xs opacity-90">{change}</div>
        ) : null}
      </div>
    </div>
  );
};

export default StatCard;
