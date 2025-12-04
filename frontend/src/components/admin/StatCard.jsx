import React from "react";

const StatCard = ({ title, value, change, icon, bgColor = "bg-blue-50" }) => {
  // Map custom class names to TailwindCSS classes
  const colorMap = {
    "stat-card-appointments": "bg-gradient-to-br from-blue-100 to-blue-50",
    "stat-card-revenue": "bg-gradient-to-br from-pink-100 to-pink-50",
    "stat-card-cancelled": "bg-gradient-to-br from-purple-100 to-purple-50",
  };

  const bgColorClass = colorMap[bgColor] || bgColor;

  return (
    <div
      className={`${bgColorClass} rounded-3xl p-6 shadow-sm border-0 hover:shadow-md transition relative overflow-hidden w-70`}
    >
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
        {icon === "appointments" && (
          <svg
            className="w-32 h-32 text-blue-600"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M8 7V3m8 4V3M3 11h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        )}
        {icon === "revenue" && (
          <svg
            className="w-32 h-32 text-pink-600"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        {icon === "cancelled" && (
          <svg
            className="w-32 h-32 text-purple-600"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M10 14l2.586-2.586a2 2 0 112.828 2.828L12 16.414l2.586 2.586a2 2 0 11-2.828 2.828L12 19.414l-2.586 2.586a2 2 0 01-2.828-2.828L9.586 16.414 7 13.828a2 2 0 112.828-2.828L10 14z" />
          </svg>
        )}
      </div>

      <div className="relative z-10">
        <div className="text-sm font-medium text-gray-600 mb-2">{title}</div>
        <div className="flex items-baseline gap-2">
          <div className="text-4xl font-bold text-gray-900">{value}</div>
          {change && (
            <div className="text-sm text-green-600 font-semibold">{change}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
