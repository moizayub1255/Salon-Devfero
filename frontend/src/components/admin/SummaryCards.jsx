import React from "react";

const SummaryCard = ({ title, items }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
      <h3 className="text-lg font-bold text-gray-800 mb-5 pb-3 border-b border-gray-100">
        {title}
      </h3>
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-gray-800">
                {item.label}
              </div>
              {item.sublabel && (
                <div className="text-xs text-gray-500 mt-1">
                  {item.sublabel}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-gray-900">
                {item.value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SummaryCard;
