import React from "react";

const StatCard = ({ title, value, change, children }) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-gray-500">{title}</div>
          <div className="text-2xl font-bold text-gray-800 mt-1">{value}</div>
        </div>
        <div className="text-sm text-gray-500">{change}</div>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
};

export default StatCard;
