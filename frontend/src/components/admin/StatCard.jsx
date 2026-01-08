import React from "react";

// StatCard: supports an optional background image while keeping readable text overlay
const StatCard = ({ title, value, icon, bgImage }) => {
  const defaultAccent = "var(--brand)";

  const containerStyle = bgImage
    ? {
        backgroundImage: `linear-gradient(rgba(115,46,155,0.72), rgba(115,46,155,0.72)), url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {
        background: `linear-gradient(135deg, ${defaultAccent}, ${defaultAccent})`,
      };

  return (
    <div
      className="rounded-lg sm:rounded-lg md:rounded-lg lg:rounded-xl p-3 sm:p-4 md:p-4 lg:p-5 relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 min-h-28 sm:min-h-32 md:min-h-32 lg:min-h-36 flex flex-col justify-between group"
      style={containerStyle}
    >
<<<<<<< Updated upstream
      <div className="absolute inset-0 opacity-20 bg-black" />
      <div className="relative z-10">
        <div className="text-2xl sm:text-3xl md:text-3xl lg:text-5xl font-bold text-white leading-tight mb-1 sm:mb-2 md:mb-2 lg:mb-3">
          {value}
        </div>
        <div className="text-xs sm:text-sm md:text-sm lg:text-base font-semibold text-white opacity-95">
          {title}
=======
      <div className="absolute inset-0 opacity-10 bg-black" />
      <div className="relative z-10 flex flex-col justify-between h-full w-full">
        {/* Value Section */}
        <div>
          <div
            ref={valueRef}
            className={`${fontSize} font-bold text-black leading-tight mb-2 sm:mb-3`}
          >
            {value}
          </div>

          {/* Title with inline Trend Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <div className={`${titleFontSize} font-semibold text-black`}>
              {title}
            </div>
            {/* Inline Trend Badge */}
            {trend.showTrend && (
              <div
                className={`inline-flex items-center gap-0.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg font-bold text-xs sm:text-xs whitespace-nowrap ${
                  trend.isPositive
                    ? "bg-green-500/30 text-black"
                    : "bg-red-500/30 text-black"
                }`}
              >
                <span>{trend.isPositive ? "↑" : "↓"}</span>
                <span>{trend.value}%</span>
              </div>
            )}
          </div>
>>>>>>> Stashed changes
        </div>
      </div>
    </div>
  );
};

export default StatCard;
