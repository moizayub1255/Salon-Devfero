import React, { useState, useEffect } from "react";

// StatCard: supports an optional background image while keeping readable text overlay
const StatCard = ({ title, value, icon, change, previousValue }) => {
  const [fontSize, setFontSize] = useState(
    "text-2xl sm:text-3xl md:text-3xl lg:text-5xl"
  );
  const [titleFontSize, setTitleFontSize] = useState(
    "text-xs sm:text-sm md:text-sm lg:text-base"
  );
  const containerRef = React.useRef(null);
  const valueRef = React.useRef(null);

  // Calculate trend based on change or previousValue
  const getTrendInfo = () => {
    let trendValue = 0;

    if (change !== undefined && change !== null) {
      // If change is provided, use it directly
      trendValue = typeof change === "string" ? parseFloat(change) : change;
    } else if (previousValue !== undefined && previousValue !== null) {
      // Calculate trend from previous and current values
      const current = typeof value === "string" ? parseFloat(value) : value;
      const previous =
        typeof previousValue === "string"
          ? parseFloat(previousValue)
          : previousValue;
      if (previous !== 0) {
        trendValue = ((current - previous) / previous) * 100;
      } else {
        trendValue = current > 0 ? 100 : 0;
      }
    }

    return {
      value: Math.abs(trendValue).toFixed(1),
      isPositive: trendValue >= 0,
      showTrend: trendValue !== 0,
    };
  };

  const trend = getTrendInfo();

  // Auto-scaling font size based on content width
  useEffect(() => {
    const checkAndAdjustFontSize = () => {
      if (valueRef.current && containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const valueWidth = valueRef.current.offsetWidth;
        const padding = 32; // p-4 (16px on each side) + margin

        // If value is too wide for container, reduce font size
        if (valueWidth + padding > containerWidth) {
          setFontSize("text-xl sm:text-2xl md:text-2xl lg:text-3xl");
          setTitleFontSize("text-xs sm:text-xs md:text-sm lg:text-sm");
        } else {
          setFontSize("text-2xl sm:text-3xl md:text-3xl lg:text-5xl");
          setTitleFontSize("text-xs sm:text-sm md:text-sm lg:text-base");
        }
      }
    };

    checkAndAdjustFontSize();
    window.addEventListener("resize", checkAndAdjustFontSize);

    return () => window.removeEventListener("resize", checkAndAdjustFontSize);
  }, [value]);

  const containerStyle = {
    background: "var(--card)",
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <div
      ref={containerRef}
      className="rounded-lg sm:rounded-lg md:rounded-lg lg:rounded-xl p-3 sm:p-4 md:p-4 lg:p-5 relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 min-h-28 sm:min-h-32 md:min-h-32 lg:min-h-36 flex flex-col justify-between group"
      style={containerStyle}
    >
      <div className="absolute inset-0 opacity-10 bg-black" />
      <div className="relative z-10 flex flex-col justify-between h-full w-full">
        {/* Value Section */}
        <div>
          <div
            ref={valueRef}
            className={`${fontSize} font-bold text-white leading-tight mb-2 sm:mb-3`}
          >
            {value}
          </div>

          {/* Title with inline Trend Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <div
              className={`${titleFontSize} font-semibold text-white opacity-95`}
            >
              {title}
            </div>

            {/* Inline Trend Badge */}
            {trend.showTrend && (
              <div
                className={`inline-flex items-center gap-0.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg font-bold text-xs sm:text-xs whitespace-nowrap ${
                  trend.isPositive
                    ? "bg-green-500/30 text-green-300"
                    : "bg-red-500/30 text-red-300"
                }`}
              >
                <span>{trend.isPositive ? "↑" : "↓"}</span>
                <span>{trend.value}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
