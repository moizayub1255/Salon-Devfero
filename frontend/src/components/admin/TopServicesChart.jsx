import React, { useState, useMemo } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import TimePeriodFilter from "./TimePeriodFilter";
import { THEME } from "../../config/theme";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const TopServicesChart = ({ services = [], bookings = [] }) => {
  const [timePeriod, setTimePeriod] = useState("month");

  // Calculate real service data from bookings
  const generateChartData = useMemo(() => {
    const now = new Date();
    let startDate = new Date();

    if (timePeriod === "day") {
      startDate.setDate(now.getDate() - 1);
    } else if (timePeriod === "month") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      startDate = new Date(
        now.getFullYear() - 1,
        now.getMonth(),
        now.getDate(),
      );
    }

    // Calculate revenue by service
    const serviceRevenue = {};

    bookings.forEach((b) => {
      const bookingDate = new Date(b.startTime || b.createdAt);
      if (bookingDate >= startDate) {
        const serviceId = b.serviceId || b.service?._id || b.service?.id;
        const serviceName = b.service?.name || b.serviceName;

        // Try to find service by ID if service name is not available
        let finalServiceName = serviceName;
        if (!finalServiceName && serviceId) {
          const service = services.find(
            (s) =>
              s._id === serviceId ||
              s._id?.toString() === serviceId?.toString() ||
              s.id === serviceId,
          );
          finalServiceName = service ? service.name : "Unknown Service";
        }

        // Skip if we still can't determine service name and ID
        if (!finalServiceName) {
          finalServiceName = "Unknown Service";
        }

        const revenue = parseFloat(b.amount || b.price || b.total || 0) || 0;

        if (!serviceRevenue[finalServiceName]) {
          serviceRevenue[finalServiceName] = 0;
        }
        serviceRevenue[finalServiceName] += revenue;
      }
    });

    // Get all services sorted by revenue (not limited to top 6)
    const sortedServices = Object.entries(serviceRevenue).sort(
      (a, b) => b[1] - a[1],
    );

    const labels = sortedServices.map(([name]) => name);
    const data = sortedServices.map(([_, revenue]) => Math.round(revenue));

    // If no data, show empty state
    if (labels.length === 0) {
      return {
        labels: ["No Data"],
        datasets: [
          {
            label: "Revenue",
            data: [0],
            backgroundColor: THEME.PRIMARY,
            borderColor: THEME.PRIMARY,
            borderWidth: 0,
            borderRadius: 6,
            hoverBackgroundColor: THEME.PRIMARY_DARK,
            barThickness: "flex",
            maxBarThickness: 50,
          },
        ],
      };
    }

    return {
      labels,
      datasets: [
        {
          label: "Revenue",
          data,
          backgroundColor: THEME.PRIMARY,
          borderColor: THEME.PRIMARY,
          borderWidth: 0,
          borderRadius: 6,
          hoverBackgroundColor: THEME.PRIMARY_DARK,
          barThickness: "flex",
          maxBarThickness: 50,
        },
      ],
    };
  }, [timePeriod, bookings, services]);

  const options = {
    indexAxis: "x",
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
        borderColor: THEME.PRIMARY,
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
          display: false,
        },
        ticks: {
          color: "#6b7280",
          font: { size: 10, weight: 500 },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(229, 231, 235, 0.3)",
        },
        ticks: {
          color: "#6b7280",
          font: { size: 11, weight: 500 },
          callback: function (value) {
            return "$" + (value / 1000).toFixed(0) + "k";
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-900">Top Services</h2>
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
        <Bar data={generateChartData} options={options} />
      </div>
    </div>
  );
};

export default TopServicesChart;
