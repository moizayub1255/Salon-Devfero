import React, { useState, useMemo, useEffect } from "react";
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

const ProductSalesChart = ({ products = [] }) => {
  const [timePeriod, setTimePeriod] = useState("month");
  const [productSalesData, setProductSalesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const INVENTORY_API =
    import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

  // Fetch product sales data from API
  useEffect(() => {
    const fetchProductSales = async () => {
      try {
        setLoading(true);
        const queryParam = `?timePeriod=${timePeriod}`;
        const response = await fetch(
          `${INVENTORY_API}/product-sales${queryParam}`,
        );

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setProductSalesData(data.data);
          }
        }
      } catch (error) {
        console.error("Error fetching product sales:", error);
        setProductSalesData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProductSales();
  }, [timePeriod]);

  // Calculate real product sales from API data
  const generateChartData = useMemo(() => {
    // Group sales by product name and calculate totals
    const productMap = {};
    productSalesData.forEach((sale) => {
      if (!productMap[sale.productName]) {
        productMap[sale.productName] = {
          quantity: 0,
          revenue: 0,
          count: 0,
        };
      }
      productMap[sale.productName].quantity += sale.quantity || 1;
      productMap[sale.productName].revenue += sale.totalAmount || 0;
      productMap[sale.productName].count += 1;
    });

    // Sort by quantity and get top 6
    const sortedProducts = Object.entries(productMap)
      .map(([name, data]) => ({
        name,
        ...data,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 6);

    const labels = sortedProducts.map((p) => p.name);
    const quantityData = sortedProducts.map((p) => p.quantity);
    const revenueData = sortedProducts.map((p) => Math.round(p.revenue));

    // If no data, show empty state
    if (labels.length === 0) {
      return {
        labels: ["No Sales Data"],
        datasets: [
          {
            label: "Units Sold",
            data: [0],
            backgroundColor: THEME.SECONDARY_LIGHT,
            borderColor: THEME.SECONDARY_LIGHT,
            borderWidth: 0,
            borderRadius: 6,
            hoverBackgroundColor: "#d97a93",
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
          label: "Units Sold",
          data: quantityData,
          backgroundColor: THEME.SECONDARY_LIGHT,
          borderColor: THEME.SECONDARY_LIGHT,
          borderWidth: 0,
          borderRadius: 6,
          hoverBackgroundColor: "#d97a93",
          barThickness: "flex",
          maxBarThickness: 50,
        },
      ],
    };
  }, [timePeriod, productSalesData]);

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
        borderColor: THEME.SECONDARY_LIGHT,
        borderWidth: 1,
        cornerRadius: 6,
        callbacks: {
          afterLabel: function (context) {
            const productName = context.label;
            const sale = productSalesData.find(
              (s) => s.productName === productName,
            );
            if (sale) {
              const revenue = Math.round(sale.totalAmount || 0);
              return `Revenue: $${revenue}`;
            }
            return "";
          },
          label: function (context) {
            return `Units: ${context.parsed.y}`;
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
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Product Sales</h2>
          {loading && <p className="text-sm text-gray-500 mt-1">Loading...</p>}
        </div>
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

export default ProductSalesChart;
