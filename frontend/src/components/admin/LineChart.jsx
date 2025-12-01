import React from "react";

// Minimal, dependency-free sparkline/line chart using SVG
const LineChart = ({ data = [] }) => {
  if (!data || !data.length) {
    // generate mock data
    data = Array.from({ length: 12 }).map((_, i) =>
      Math.floor(8000 + Math.random() * 8000)
    );
  }

  const width = 720;
  const height = 160;
  const padding = 12;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data
    .map((v, i) => {
      const x = padding + (i * (width - padding * 2)) / (data.length - 1);
      const y =
        height -
        padding -
        ((v - min) / (max - min || 1)) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-800">Recent Sales</h3>
        <div className="text-sm text-gray-500">Monthly</div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
        <polyline
          fill="none"
          stroke="#7c3aed"
          strokeWidth="2.5"
          points={points}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export default LineChart;
