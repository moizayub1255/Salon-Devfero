import React from "react";

const ReportSummaryCard = ({ title, value, icon, change, unit = "" }) => {
  const getTrendColor = () => {
    if (!change || change === 0) return "text-gray-600";
    return change > 0 ? "text-green-600" : "text-red-600";
  };

  const getTrendIcon = () => {
    if (!change || change === 0) return "—";
    return change > 0 ? "↑" : "↓";
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between">
      {/* Header with icon */}
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600">
            {icon}
          </div>
        )}
      </div>

      {/* Value display */}
      <div className="mb-3">
        <div className="text-3xl font-bold text-gray-900">
          {value}
          {unit && <span className="text-lg text-gray-600 ml-1">{unit}</span>}
        </div>
      </div>

      {/* Trend indicator */}
      {change !== undefined && change !== null && (
        <div
          className={`text-sm font-medium ${getTrendColor()} flex items-center gap-1`}
        >
          <span>{getTrendIcon()}</span>
          <span>{Math.abs(change)}% from last period</span>
        </div>
      )}
    </div>
  );
};

export default ReportSummaryCard;
