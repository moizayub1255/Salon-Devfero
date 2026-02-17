import React, { useState, useMemo, useEffect } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import TimePeriodFilter from "./TimePeriodFilter";
import { THEME } from "../../config/theme";

ChartJS.register(ArcElement, Tooltip, Legend);

const RevenuePieChart = ({ bookings = [], services = [] }) => {
  const [timePeriod, setTimePeriod] = useState("month");
  const [productSales, setProductSales] = useState([]);
  const INVENTORY_API =
    import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

  // Fetch product sales data
  useEffect(() => {
    const fetchProductSales = async () => {
      try {
        const queryParam = `?timePeriod=${timePeriod}`;
        const response = await fetch(
          `${INVENTORY_API}/product-sales/chart/data${queryParam}`,
        );

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setProductSales(data.data);
          }
        }
      } catch (error) {
        console.error("Error fetching product sales:", error);
        setProductSales([]);
      }
    };

    fetchProductSales();
  }, [timePeriod]);

  // Calculate real revenue breakdown from bookings, services, and product sales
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

    // Categorize services and calculate revenue
    const hairServices = bookings
      .filter((b) => {
        const bookingDate = new Date(b.startTime || b.createdAt);
        const service = services.find((s) => s._id === b.serviceId);
        return (
          bookingDate >= startDate &&
          service &&
          service.name &&
          (service.name.toLowerCase().includes("hair") ||
            service.name.toLowerCase().includes("cut") ||
            service.name.toLowerCase().includes("color"))
        );
      })
      .reduce(
        (sum, b) =>
          sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
        0,
      );

    const spaServices = bookings
      .filter((b) => {
        const bookingDate = new Date(b.startTime || b.createdAt);
        const service = services.find((s) => s._id === b.serviceId);
        return (
          bookingDate >= startDate &&
          service &&
          service.name &&
          (service.name.toLowerCase().includes("spa") ||
            service.name.toLowerCase().includes("massage") ||
            service.name.toLowerCase().includes("facial"))
        );
      })
      .reduce(
        (sum, b) =>
          sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
        0,
      );

    const otherServices = bookings
      .filter((b) => {
        const bookingDate = new Date(b.startTime || b.createdAt);
        const service = services.find((s) => s._id === b.serviceId);
        return (
          bookingDate >= startDate &&
          (!service ||
            (!service.name.toLowerCase().includes("hair") &&
              !service.name.toLowerCase().includes("cut") &&
              !service.name.toLowerCase().includes("color") &&
              !service.name.toLowerCase().includes("spa") &&
              !service.name.toLowerCase().includes("massage") &&
              !service.name.toLowerCase().includes("facial")))
        );
      })
      .reduce(
        (sum, b) =>
          sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
        0,
      );

    // Calculate retail sales from product sales data
    const retailSales = productSales.reduce(
      (sum, sale) => sum + (parseFloat(sale.totalAmount || 0) || 0),
      0,
    );

    const total = hairServices + spaServices + otherServices + retailSales;

    return {
      labels: [
        "Hair Services",
        "Spa Services",
        "Other Services",
        "Retail Sales",
      ],
      datasets: [
        {
          data: [
            Math.round(hairServices),
            Math.round(spaServices),
            Math.round(otherServices),
            Math.round(retailSales),
          ],
          backgroundColor: [
            THEME.SECONDARY,
            THEME.SECONDARY,
            THEME.SECONDARY,
            THEME.SECONDARY,
          ],
          borderColor: "#FFFFFF",
          borderWidth: 2,
          hoverBorderColor: "#000000",
          hoverBorderWidth: 3,
        },
      ],
    };
  }, [timePeriod, bookings, services, productSales]);

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          font: {
            size: 12,
            weight: 500,
          },
          color: "#1f2937",
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = (((context.parsed || 0) / total) * 100).toFixed(
              1,
            );
            return `$${context.parsed} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-900">Revenue Breakdown</h2>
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
        <Pie data={generateChartData} options={options} />
      </div>
    </div>
  );
};

export default RevenuePieChart;
