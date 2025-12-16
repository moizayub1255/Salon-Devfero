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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const LineChart = ({ data = [], bookings = [] }) => {
  const [timePeriod, setTimePeriod] = useState("yearly");
  const [chartData, setChartData] = useState(null);
  const [labels, setLabels] = useState([]);

  // Generate real data based on bookings and time period
  useEffect(() => {
    let newLabels = [];
    let newData = [];
    let newDataPrevious = [];

    if (timePeriod === "today") {
      // 24 hours today vs yesterday
      newLabels = Array.from({ length: 24 }, (_, i) => `${i}:00`);

      // Today's data
      newData = Array.from({ length: 24 }, (_, i) => {
        const now = new Date();
        const hour = i;
        const todayStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          hour,
          0,
          0
        );
        const todayEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          hour + 1,
          0,
          0
        );

        const total = (bookings || []).reduce((sum, b) => {
          const bookingTime = new Date(b.startTime || b.createdAt || 0);
          return bookingTime >= todayStart && bookingTime < todayEnd
            ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
            : sum;
        }, 0);

        return Math.round(total);
      });

      // Yesterday's data
      newDataPrevious = Array.from({ length: 24 }, (_, i) => {
        const now = new Date();
        const hour = i;
        const yesterdayStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 1,
          hour,
          0,
          0
        );
        const yesterdayEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 1,
          hour + 1,
          0,
          0
        );

        const total = (bookings || []).reduce((sum, b) => {
          const bookingTime = new Date(b.startTime || b.createdAt || 0);
          return bookingTime >= yesterdayStart && bookingTime < yesterdayEnd
            ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
            : sum;
        }, 0);

        return Math.round(total);
      });
    } else if (timePeriod === "monthly") {
      // 30 days this month vs last month
      newLabels = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`);

      // This month's data
      newData = Array.from({ length: 30 }, (_, i) => {
        const now = new Date();
        const dayStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          i + 1,
          0,
          0,
          0
        );
        const dayEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          i + 2,
          0,
          0,
          0
        );

        const total = (bookings || []).reduce((sum, b) => {
          const bookingDate = new Date(b.startTime || b.createdAt || 0);
          return bookingDate >= dayStart && bookingDate < dayEnd
            ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
            : sum;
        }, 0);

        return Math.round(total);
      });

      // Last month's data
      newDataPrevious = Array.from({ length: 30 }, (_, i) => {
        const now = new Date();
        const dayStart = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          i + 1,
          0,
          0,
          0
        );
        const dayEnd = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          i + 2,
          0,
          0,
          0
        );

        const total = (bookings || []).reduce((sum, b) => {
          const bookingDate = new Date(b.startTime || b.createdAt || 0);
          return bookingDate >= dayStart && bookingDate < dayEnd
            ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
            : sum;
        }, 0);

        return Math.round(total);
      });
      // Yearly (12 months) this year vs last year
      newLabels = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];

      // This year's data
      newData = Array.from({ length: 12 }, (_, i) => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), i, 1);
        const monthEnd = new Date(now.getFullYear(), i + 1, 1);

        const total = (bookings || []).reduce((sum, b) => {
          const bookingDate = new Date(b.startTime || b.createdAt || 0);
          return bookingDate >= monthStart && bookingDate < monthEnd
            ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
            : sum;
        }, 0);

        return Math.round(total);
      });

      // Last year's data
      newDataPrevious = Array.from({ length: 12 }, (_, i) => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear() - 1, i, 1);
        const monthEnd = new Date(now.getFullYear() - 1, i + 1, 1);

        const total = (bookings || []).reduce((sum, b) => {
          const bookingDate = new Date(b.startTime || b.createdAt || 0);
          return bookingDate >= monthStart && bookingDate < monthEnd
            ? sum + (parseFloat(b.amount || b.price || b.total || 0) || 0)
            : sum;
        }, 0);

        return Math.round(total);
      });
    }

    setLabels(newLabels);
    setChartData({
      labels: newLabels,
      datasets: [
        {
          label:
            timePeriod === "today"
              ? "Today"
              : timePeriod === "monthly"
              ? "This Month"
              : "This Year",
          data: newData,
          borderColor: "#732E9B",
          backgroundColor: "rgba(115, 46, 155, 0.15)",
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: "#732E9B",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        },
        {
          label:
            timePeriod === "today"
              ? "Yesterday"
              : timePeriod === "monthly"
              ? "Last Month"
              : "Last Year",
          data: newDataPrevious,
          borderColor: "#c4b5fd",
          backgroundColor: "rgba(196, 181, 253, 0.1)",
          borderWidth: 2.5,
          borderDash: [5, 5],
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: "#c4b5fd",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        },
      ],
    });
  }, [timePeriod, bookings]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          font: { size: 12, weight: 500 },
          color: "#6b7280",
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
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          font: { size: 11 },
          color: "#9ca3af",
          callback: (value) => `$${(value / 1000).toFixed(0)}k`,
        },
        beginAtZero: true,
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11 },
          color: "#9ca3af",
          maxTicksLimit: window.innerWidth < 768 ? 5 : 12,
        },
      },
    },
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-white rounded-lg sm:rounded-2xl lg:rounded-3xl p-3 sm:p-4 md:p-6 lg:p-8 shadow-sm border border-purple-200 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-800">
          Sales Graph
        </h3>
        <div className="flex gap-1.5 sm:gap-2 flex-nowrap overflow-x-auto">
          {["Today", "Monthly", "Yearly"].map((period) => (
            <button
              key={period}
              onClick={() => setTimePeriod(period.toLowerCase())}
              className={`px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                timePeriod === period.toLowerCase()
                  ? "bg-purple-700 text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-200 hover:border-purple-200"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {chartData && (
        <div className="bg-white rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 lg:p-6 shadow-sm w-full overflow-x-auto">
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
