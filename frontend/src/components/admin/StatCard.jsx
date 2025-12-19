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
      <div className="absolute inset-0 opacity-20 bg-black" />
      <div className="relative z-10">
        <div className="text-2xl sm:text-3xl md:text-3xl lg:text-5xl font-bold text-white leading-tight mb-1 sm:mb-2 md:mb-2 lg:mb-3">
          {value}
        </div>
        <div className="text-xs sm:text-sm md:text-sm lg:text-base font-semibold text-white opacity-95">
          {title}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
