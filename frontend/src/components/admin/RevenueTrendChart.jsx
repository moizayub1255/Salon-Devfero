import React, { useState, useMemo } from "react";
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
import TimePeriodFilter from "./TimePeriodFilter";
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

const RevenueTrendChart = ({ bookings = [] }) => {
  const [timePeriod, setTimePeriod] = useState("month");

  // Calculate real revenue trend from bookings
  const generateChartData = useMemo(() => {
    let labels = [];
    let data = [];
    const now = new Date();

    if (timePeriod === "day") {
      // Last 7 days
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      labels = days;

      const today = new Date();
      const currentDay = today.getDay();
      const diffFromMonday = (currentDay + 6) % 7;
      const monday = new Date(today);
      monday.setDate(today.getDate() - diffFromMonday);

      data = labels.map((_, i) => {
        const start = new Date(monday);
        start.setDate(monday.getDate() + i);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setHours(23, 59, 59, 999);

        return Math.round(
          bookings
            .filter((b) => {
              const bookingDate = new Date(b.startTime || b.createdAt);
              return bookingDate >= start && bookingDate < end;
            })
            .reduce(
              (sum, b) =>
                sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
              0,
            ),
        );
      });
    } else if (timePeriod === "month") {
      // Last 12 months
      const months = [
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
      labels = months;

      data = months.map((_, idx) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (11 - idx), 1);
        const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
        const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1);

        return Math.round(
          bookings
            .filter((b) => {
              const bookingDate = new Date(b.startTime || b.createdAt);
              return bookingDate >= monthStart && bookingDate < monthEnd;
            })
            .reduce(
              (sum, b) =>
                sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
              0,
            ),
        );
      });
    } else {
      // Last 5 years
      const years = ["2020", "2021", "2022", "2023", "2024"];
      labels = years;

      data = years.map((year) => {
        const yearNum = parseInt(year);
        const yearStart = new Date(yearNum, 0, 1);
        const yearEnd = new Date(yearNum + 1, 0, 1);

        return Math.round(
          bookings
            .filter((b) => {
              const bookingDate = new Date(b.startTime || b.createdAt);
              return bookingDate >= yearStart && bookingDate < yearEnd;
            })
            .reduce(
              (sum, b) =>
                sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
              0,
            ),
        );
      });
    }

    return {
      labels,
      datasets: [
        {
          label: "Revenue",
          data,
          borderColor: THEME.SECONDARY,
          backgroundColor: `${THEME.SECONDARY}1A`,
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: THEME.SECONDARY,
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: THEME.SECONDARY,
        },
      ],
    };
  }, [timePeriod, bookings]);

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(31, 41, 55, 0.8)",
        padding: 10,
        titleFont: { size: 12, weight: "bold" },
        bodyFont: { size: 11 },
        borderColor: THEME.SECONDARY,
        borderWidth: 1,
        cornerRadius: 6,
        callbacks: {
          label: function (context) {
            return `$${context.parsed.y.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(229, 231, 235, 0.3)",
        },
        ticks: {
          color: "#6b7280",
          font: { size: 11, weight: 500 },
        },
      },
      y: {
        grid: {
          color: "rgba(229, 231, 235, 0.3)",
        },
        ticks: {
          color: "#6b7280",
          font: { size: 11, weight: 500 },
          callback: function (value) {
            return "$" + value.toLocaleString();
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-900">Revenue Trend</h2>
        <TimePeriodFilter
          period={timePeriod}
          onChange={setTimePeriod}
          label={false}
        />
      </div>
      <div
        className="chart-wrapper"
        style={{ position: "relative", height: "300px" }}
      >
        <Line data={generateChartData} options={options} />
      </div>
    </div>
  );
};

export default RevenueTrendChart;
