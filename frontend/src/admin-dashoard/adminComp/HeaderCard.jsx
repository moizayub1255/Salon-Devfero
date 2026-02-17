import React from "react";
import { THEME } from "../../config/theme";

const HeaderCard = ({ title, subtitle }) => {
  return (
    <div
      className="rounded-2xl p-6 shadow-lg border"
      style={{
        background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
        borderColor: "rgba(115, 46, 155, 0.3)",
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-2xl font-extrabold text-white">{title}</div>
          {subtitle && (
            <div className="text-sm text-slate-400 mt-1">{subtitle}</div>
          )}
        </div>
        <div
          className="w-28 h-16 rounded-lg shadow-inner border"
          style={{
            background:
              "linear-gradient(to right, rgba(233, 147, 174, 0.2), rgba(212, 51, 101, 0.2))",
            borderColor: "rgba(212, 51, 101, 0.2)",
          }}
        />
      </div>
    </div>
  );
};

export default HeaderCard;
