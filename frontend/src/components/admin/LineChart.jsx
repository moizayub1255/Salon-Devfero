import React, { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { THEME } from "../../config/theme";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const LineChart = ({ data = [], bookings = [] }) => {
  const [timePeriod, setTimePeriod] = useState("yearly");
  const [chartData, setChartData] = useState(null);
  // derive admin theme colors from CSS vars so chart matches dark theme
  const cssVars =
    typeof window !== "undefined" && window.getComputedStyle
      ? window.getComputedStyle(document.documentElement)
      : null;
  const inkColor = (cssVars && cssVars.getPropertyValue("--ink")) || "#f1f5f9";
  const cardColor =
    (cssVars && cssVars.getPropertyValue("--card")) || "#1e293b";

  useEffect(() => {
    let newLabels = [];
    let newData = [];
    let newDataPrevious = [];

    const safeSumForRange = (start, end) => {
      return (bookings || []).reduce((sum, b) => {
        const bookingDate = new Date(b.startTime || b.createdAt || 0);
        return bookingDate >= start && bookingDate < end
          ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
          : sum;
      }, 0);
    };

    const now = new Date();

    if (timePeriod === "weekly") {
      const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      newLabels = dayLabels;
      const today = new Date();
      const currentDay = today.getDay();
      const diffFromMonday = (currentDay + 6) % 7;
      const monday = new Date(today);
      monday.setDate(today.getDate() - diffFromMonday);
      newData = newLabels.map((_, i) => {
        const start = new Date(monday);
        start.setDate(monday.getDate() + i);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setHours(23, 59, 59, 999);
        return Math.round(safeSumForRange(start, end));
      });
      const prevMonday = new Date(monday);
      prevMonday.setDate(monday.getDate() - 7);
      newDataPrevious = newLabels.map((_, i) => {
        const start = new Date(prevMonday);
        start.setDate(prevMonday.getDate() + i);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setHours(23, 59, 59, 999);
        return Math.round(safeSumForRange(start, end));
      });
    } else if (timePeriod === "monthly") {
      const monthNames = (dt) =>
        dt.toLocaleString(undefined, { month: "long" });
      const months = Array.from({ length: 12 }).map((_, idx) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (11 - idx), 1);
        return d;
      });
      newLabels = months.map((m) => monthNames(m));

      if (Array.isArray(data) && data.length === 12) {
        newData = data.map((v) => Math.round(v || 0));
      } else {
        newData = months.map((m) => {
          const monthStart = new Date(m.getFullYear(), m.getMonth(), 1);
          const monthEnd = new Date(m.getFullYear(), m.getMonth() + 1, 1);
          return Math.round(safeSumForRange(monthStart, monthEnd));
        });
      }

      newDataPrevious = months.map((m, i) => {
        if (i === 0) {
          const prevStart = new Date(m.getFullYear(), m.getMonth() - 1, 1);
          const prevEnd = new Date(m.getFullYear(), m.getMonth(), 1);
          return Math.round(safeSumForRange(prevStart, prevEnd));
        }
        return Math.round(newData[i - 1] || 0);
      });
    } else if (timePeriod === "yearly") {
      const years = Array.from({ length: 5 }).map(
        (_, i) => now.getFullYear() - (4 - i),
      );
      newLabels = years.map((y) => String(y));
      newData = years.map((y) => {
        const start = new Date(y, 0, 1);
        const end = new Date(y + 1, 0, 1);
        return Math.round(safeSumForRange(start, end));
      });
      const prevYears = years.map((y) => y - 1);
      newDataPrevious = prevYears.map((y) => {
        const start = new Date(y, 0, 1);
        const end = new Date(y + 1, 0, 1);
        return Math.round(safeSumForRange(start, end));
      });
    }

    setChartData({
      labels: newLabels,
      datasets: [
        {
          label:
            timePeriod === "weekly"
              ? "This Week"
              : timePeriod === "today"
                ? "Today"
                : timePeriod === "monthly"
                  ? "This Month"
                  : "This Year",
          data: newData,
          borderColor: THEME.SECONDARY,
          backgroundColor: `${THEME.SECONDARY}1F`,
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: THEME.SECONDARY,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        },
        {
          label:
            timePeriod === "weekly"
              ? "Previous Week"
              : timePeriod === "today"
                ? "Yesterday"
                : timePeriod === "monthly"
                  ? "Last Month"
                  : "Last Year",
          data: newDataPrevious,
          borderColor: THEME.SECONDARY_LIGHT,
          backgroundColor: `${THEME.SECONDARY_LIGHT}14`,
          borderWidth: 2.5,
          borderDash: [5, 5],
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: THEME.SECONDARY_LIGHT,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        },
      ],
    });
  }, [timePeriod, bookings, data]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          font: { size: 12, weight: 500 },
          color: "#374151",
          usePointStyle: true,
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        padding: 12,
        titleFont: { size: 13, weight: 600 },
        bodyFont: { size: 12 },
        cornerRadius: 8,
        displayColors: false,
      },
    },
    scales: {
      y: {
        grid: {
          color: "rgba(0,0,0,0.04)",
          drawBorder: false,
        },
        ticks: {
          font: { size: 11 },
          color: "#6b7280",
          callback: (value) => {
            try {
              return `$${Number(value).toLocaleString()}`;
            } catch (e) {
              return `$${value}`;
            }
          },
        },
        beginAtZero: true,
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11 },
          color: "#6b7280",
          maxTicksLimit: window.innerWidth < 768 ? 5 : 12,
        },
      },
    },
  };

  return (
    <div
      style={{ background: "#ffffff", color: "#1f2937" }}
      className="rounded-lg sm:rounded-2xl lg:rounded-3xl p-3 sm:p-4 md:p-6 lg:p-8 w-full"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6">
        <div>
          <h3
            className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold"
            style={{ color: "#1f2937" }}
          >
            Sales Graph
          </h3>
          {timePeriod === "weekly" && (
            <div className="text-sm text-gray-500">
              Compared to previous week
            </div>
          )}
          {timePeriod === "monthly" && (
            <div className="text-sm text-gray-500">Compared to last month</div>
          )}
          {timePeriod === "yearly" && (
            <div className="text-sm text-gray-500">Compared to last year</div>
          )}
        </div>
        <div className="flex gap-1.5 sm:gap-2 flex-nowrap overflow-x-auto">
          {["Weekly", "Monthly", "Yearly"].map((period) => {
            const key = period.toLowerCase();
            const active = timePeriod === key;
            return (
              <button
                key={period}
                onClick={() => setTimePeriod(key)}
                style={
                  active
                    ? {
                        background: "var(--brand)",
                        color: "#ffffff",
                        borderColor: "var(--button-color)",
                      }
                    : {
                        color: "var(--ink)",
                        borderColor: "var(--line)",
                      }
                }
                className={`px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap border ${
                  active ? "shadow-md" : "bg-transparent hover:bg-gray-50"
                }`}
              >
                {period}
              </button>
            );
          })}
        </div>
      </div>

      {chartData && (
        <div
          className="rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 lg:p-6 w-full overflow-x-auto card elev-3 shadow-lg"
          style={{
            background: "#ffffff",
            color: "#1f2937",
            borderColor: "#e5e7eb",
          }}
        >
          <div
            style={{
              minHeight: "clamp(200px, 50vw, 350px)",
              position: "relative",
              width: "100%",
            }}
          >
            <Line data={chartData} options={options} />
          </div>
        </div>
      )}
    </div>
  );
};

export default LineChart;
