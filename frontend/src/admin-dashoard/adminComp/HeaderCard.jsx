import React from "react";

const HeaderCard = ({ title, subtitle }) => {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-purple-900 via-slate-800 to-slate-900 p-6 shadow-lg border border-purple-700/30">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-2xl font-extrabold text-purple-300">{title}</div>
          {subtitle && (
            <div className="text-sm text-slate-400 mt-1">{subtitle}</div>
          )}
        </div>
        <div className="w-28 h-16 rounded-lg bg-gradient-to-br from-purple-700/20 to-slate-700/20 shadow-inner border border-purple-600/20" />
      </div>
    </div>
  );
};

export default HeaderCard;
