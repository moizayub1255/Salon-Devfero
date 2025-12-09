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

    if (timePeriod === "today") {
      // 24 hours
      newLabels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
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
    } else if (timePeriod === "monthly") {
      // 30 days
      newLabels = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`);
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
    } else {
      // Yearly (12 months)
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
    }

    setLabels(newLabels);
    setChartData({
      labels: newLabels,
      datasets: [
        {
          label: "Revenue",
          data: newData,
          borderColor: "#732E9B",
          backgroundColor: "rgba(115, 46, 155, 0.12)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: "#732E9B",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverRadius: 7,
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
    <div className="bg-gradient-to-br from-[#f3e8fa] to-white rounded-3xl p-4 sm:p-6 lg:p-8 shadow-sm border border-[#e9d5ff] w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-6">
        <h3 className="text-lg sm:text-xl font-bold text-gray-800">
          Revenue Analytics
        </h3>
        <div className="flex gap-2 flex-wrap">
          {["Today", "Monthly", "Yearly"].map((period) => (
            <button
              key={period}
              onClick={() => setTimePeriod(period.toLowerCase())}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                timePeriod === period.toLowerCase()
                  ? "bg-[#732E9B] text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-200 hover:border-[#e9d5ff]"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {chartData && (
        <div className="bg-white rounded-2xl p-3 sm:p-4 lg:p-6 shadow-sm w-full overflow-x-auto">
          <div
            style={{
              minHeight: "clamp(220px, 50vw, 350px)",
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
