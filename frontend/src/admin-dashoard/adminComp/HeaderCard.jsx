import React from "react";

const HeaderCard = ({ title, subtitle }) => {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-emerald-50 to-amber-50 p-6 shadow-sm border border-white/60">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-2xl font-extrabold text-emerald-700">
            {title}
          </div>
          {subtitle && (
            <div className="text-sm text-gray-600 mt-1">{subtitle}</div>
          )}
        </div>
        <div className="w-28 h-16 rounded-lg bg-white/40 shadow-inner" />
      </div>
    </div>
  );
};

export default HeaderCard;
