import React from "react";

const SummaryCard = ({ title, items, icon }) => {
  return (
    <div
      style={{
        background: "#ffffff",
        borderColor: "#e5e7eb",
      }}
      className="rounded-lg sm:rounded-xl md:rounded-2xl p-4 sm:p-5 md:p-6 lg:p-7 border transition-all duration-300 h-full hover:shadow-lg card elev-3"
    >
      {/* Header with icon and title */}
      <div
        className="flex items-center gap-3 mb-5 sm:mb-6 md:mb-7 pb-4 sm:pb-5 md:pb-6"
        style={{
          borderBottom: "2px solid #e5e7eb",
        }}
      >
        {icon && (
          <div
            className="flex-shrink-0 p-2 sm:p-2.5 md:p-3 rounded-lg border"
            style={{
              background: "rgba(217, 51, 101, 0.08)",
              borderColor: "rgba(217, 51, 101, 0.2)",
            }}
          >
            <span
              className="text-lg sm:text-xl md:text-2xl"
              style={{ color: "var(--brand)" }}
            >
              {icon}
            </span>
          </div>
        )}
        <h3
          className="text-sm sm:text-base md:text-lg lg:text-xl font-bold leading-tight"
          style={{ color: "#1f2937" }}
        >
          {title}
        </h3>
      </div>

      {/* Items list with improved spacing and structure */}
      <div className="space-y-3 sm:space-y-4 max-h-52 sm:max-h-60 md:max-h-72 overflow-y-auto scroll-custom summary-scroll-container hide-scrollbar">
        {items && items.length > 0 ? (
          items.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 py-3 sm:py-3.5 px-2 sm:px-3 rounded-lg transition-colors"
              style={{
                background: "rgba(217, 51, 101, 0.04)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(217, 51, 101, 0.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(217, 51, 101, 0.04)";
              }}
            >
              <div className="min-w-0 flex-1">
                <div
                  className="text-xs sm:text-sm font-semibold truncate leading-snug"
                  style={{ color: "#374151" }}
                >
                  {item.label}
                </div>
                {item.sublabel && (
                  <div
                    className="text-xs mt-1 sm:mt-1.5 truncate"
                    style={{ color: "#6b7280" }}
                  >
                    {item.sublabel}
                  </div>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <div
                  className="text-xs sm:text-sm font-bold whitespace-nowrap"
                  style={{ color: "var(--brand)" }}
                >
                  {item.value}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div
            className="text-xs sm:text-sm text-center py-6 sm:py-8 rounded-lg"
            style={{ color: "#9ca3af" }}
          >
            No data available
          </div>
        )}

        {items && items.length > 3 && (
          <div
            className="mt-4 sm:mt-5 pt-4 sm:pt-5 text-xs text-center"
            style={{
              color: "#9ca3af",
              borderTop: "1px solid #e5e7eb",
            }}
          >
            +{items.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;
