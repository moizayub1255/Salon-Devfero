import React from "react";

const SummaryCard = ({ title, items, icon }) => {
  return (
    <div className="bg-white rounded-lg sm:rounded-xl md:rounded-2xl p-4 sm:p-5 md:p-6 lg:p-7 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 h-full">
      {/* Header with icon and title */}
      <div className="flex items-start gap-3 mb-4 sm:mb-5 md:mb-6 pb-4 sm:pb-5 md:pb-6 border-b border-gray-200">
        {icon && (
          <div className="flex-shrink-0 p-2 sm:p-2.5 md:p-3 bg-purple-100 rounded-lg">
            <span
              className="text-lg sm:text-xl md:text-2xl"
              style={{ color: "var(--brand)" }}
            >
              {icon}
            </span>
          </div>
        )}
        <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-gray-900">
          {title}
        </h3>
      </div>

      {/* Items list with better spacing */}
      <div className="space-y-3 sm:space-y-4 md:space-y-5 max-h-52 sm:max-h-60 md:max-h-72 overflow-y-auto scroll-custom">
        {items && items.length > 0 ? (
          items.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 last:pb-0 last:border-b-0 border-b border-gray-100"
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                  {item.label}
                </div>
                {item.sublabel && (
                  <div className="text-xs text-gray-500 mt-0.5 sm:mt-1 truncate">
                    {item.sublabel}
                  </div>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <div
                  className="text-xs sm:text-sm font-bold"
                  style={{ color: "var(--brand)" }}
                >
                  {item.value}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-xs sm:text-sm text-gray-400 text-center py-4">
            No data available
          </div>
        )}

        {items && items.length > 3 && (
          <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 text-xs text-gray-500 text-center border-t border-gray-100">
            +{items.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;
