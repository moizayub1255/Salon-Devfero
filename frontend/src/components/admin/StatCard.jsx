import React from "react";

// Gradient stat cards for overview section
const StatCard = ({
  title,
  value,
  change,
  gradient = "from-purple-500 to-purple-700",
  icon,
  bgColor,
}) => {
  // All cards use purple gradient
  const cardGradient = "from-purple-500 to-purple-700";

  return (
    
    
    <div
      className={`rounded-lg sm:rounded-lg md:rounded-lg lg:rounded-xl p-3 sm:p-4 md:p-4 lg:p-5 relative overflow-hidden bg-gradient-to-br ${cardGradient} shadow-lg hover:shadow-xl transition-all duration-300 min-h-28 sm:min-h-32 md:min-h-32 lg:min-h-36 flex flex-col justify-between group`}
    >
      
      {/* Background pattern overlay */}
      
      <div className="absolute inset-0 opacity-10">
        <svg
          className="w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="pattern"
              x="0"
              y="0"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="10" cy="10" r="1" fill="white" opacity="0.5" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#pattern)" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <div className="text-2xl sm:text-3xl md:text-3xl lg:text-5xl font-bold text-white leading-tight mb-1 sm:mb-2 md:mb-2 lg:mb-3">
          {value}
        </div>
        <div className="text-xs sm:text-sm md:text-sm lg:text-base font-semibold text-white opacity-90">
          {title}
        </div>
        {change && (
          <div className="mt-1 sm:mt-2 md:mt-1 lg:mt-2 text-xs text-white opacity-80">
            {change}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
