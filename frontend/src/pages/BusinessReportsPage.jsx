import React, { useState, useEffect } from "react";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import ReportSummaryCard from "../components/admin/ReportSummaryCard";
import RevenuePieChart from "../components/admin/RevenuePieChart";
import RevenueTrendChart from "../components/admin/RevenueTrendChart";
import TopServicesChart from "../components/admin/TopServicesChart";
import ProductSalesChart from "../components/admin/ProductSalesChart";
import { clearLocalUser } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const BusinessReportsPage = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [summaryData, setSummaryData] = useState({
    totalRevenue: 0,
    totalAppointments: 0,
    newClients: 0,
    retailSales: 0,
    previousRevenue: 0,
    previousAppointments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [overviewRange, setOverviewRange] = useState("Monthly");

  // Fetch all data from APIs
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem("user")) || {};
        const token = user.token;

        // Fetch bookings
        const bookingsRes = await fetch(`${API_BASE}/bookings`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const bookingsData = await bookingsRes.json();
        const bookingsList = bookingsData.data?.bookings || [];
        setBookings(bookingsList);

        // Fetch services
        const servicesRes = await fetch(`${API_BASE}/services`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const servicesData = await servicesRes.json();
        const servicesList = servicesData.data?.services || [];
        setServices(servicesList);

        // Fetch products/inventory
        const productsRes = await fetch(`${API_BASE}/inventory`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const productsData = await productsRes.json();
        const productsList = Array.isArray(productsData.data)
          ? productsData.data
          : [];
        setProducts(productsList);

        // Fetch users for new clients calculation
        const usersRes = await fetch(`${USER_API_BASE}/users`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const usersData = await usersRes.json();
        const usersList = usersData.data?.users || [];
        setUsers(usersList);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Calculate summary metrics from real data for a given range
  const calculateSummaryMetrics = (
    bookingsList = [],
    usersList = [],
    productsList = [],
    range = overviewRange,
  ) => {
    const now = new Date();

    let currentStart;
    let previousStart;
    let previousEnd = now;

    if (range === "Today") {
      currentStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      previousStart = new Date(currentStart);
      previousStart.setDate(currentStart.getDate() - 1);
      previousEnd = new Date(currentStart);
    } else if (range === "Yearly") {
      currentStart = new Date(now.getFullYear(), 0, 1);
      previousStart = new Date(now.getFullYear() - 1, 0, 1);
      previousEnd = new Date(now.getFullYear(), 0, 1);
    } else {
      // Default to Monthly
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      previousEnd = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const inRange = (date) => date >= currentStart && date < now;
    const inPrevious = (date) => date >= previousStart && date < previousEnd;

    const currentBookings = bookingsList.filter((b) => {
      const bookingDate = new Date(b.startTime || b.createdAt || 0);
      return inRange(bookingDate);
    });

    const previousBookings = bookingsList.filter((b) => {
      const bookingDate = new Date(b.startTime || b.createdAt || 0);
      return inPrevious(bookingDate);
    });

    const totalRevenue = currentBookings.reduce(
      (sum, b) => sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
      0,
    );
    const previousRevenue = previousBookings.reduce(
      (sum, b) => sum + (parseFloat(b.amount || b.price || b.total || 0) || 0),
      0,
    );

    const totalAppointments = currentBookings.length;
    const previousAppointments = previousBookings.length;

    // New clients in current period
    const newClients = usersList.filter((u) => {
      const userDate = new Date(u.createdAt || 0);
      return inRange(userDate);
    }).length;

    const retailSales = (productsList || []).reduce(
      (sum, p) =>
        sum +
        (parseFloat(p.price || 0) || 0) * (parseInt(p.quantity || 0) || 0),
      0,
    );

    const revenueTrend =
      previousRevenue > 0
        ? ((totalRevenue - previousRevenue) / previousRevenue) * 100
        : 0;
    const appointmentsTrend =
      previousAppointments > 0
        ? ((totalAppointments - previousAppointments) / previousAppointments) *
          100
        : 0;

    setSummaryData({
      totalRevenue: Math.round(totalRevenue),
      totalAppointments,
      newClients,
      retailSales: Math.round(retailSales),
      previousRevenue: Math.round(previousRevenue),
      previousAppointments,
      revenueTrend: revenueTrend.toFixed(1),
      appointmentsTrend: appointmentsTrend.toFixed(1),
    });
  };

  // Recalculate summary when relevant data or range changes
  useEffect(() => {
    calculateSummaryMetrics(bookings, users, products, overviewRange);
  }, [bookings, users, products, overviewRange]);

  return (
    <div className="admin-main-container">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        adminUser={
          (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
          JSON.parse(localStorage.getItem("user") || "null")
        }
        onEditProfile={() => setShowEditProfile(true)}
      />
      <main className="admin-main">
        <TopNav
          title="Business Reports"
          adminUser={
            (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
            JSON.parse(localStorage.getItem("user") || "null")
          }
          setMobileOpen={setMobileOpen}
          mobileOpen={mobileOpen}
        />

        <div className="admin-content p-4 sm:p-6 lg:p-8">
          {/* Summary Cards Section */}
          <section className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-900">
                Dashboard Overview
              </h1>
              <select
                value={overviewRange}
                onChange={(e) => setOverviewRange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-white"
                aria-label="Overview range"
              >
                <option>Today</option>
                <option>Monthly</option>
                <option>Yearly</option>
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <ReportSummaryCard
                title="Total Revenue"
                value={`$${summaryData.totalRevenue.toLocaleString()}`}
                change={parseFloat(summaryData.revenueTrend) || 0}
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
                  </svg>
                }
              />
              <ReportSummaryCard
                title="Appointments"
                value={summaryData.totalAppointments}
                change={parseFloat(summaryData.appointmentsTrend) || 0}
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z" />
                  </svg>
                }
              />
              <ReportSummaryCard
                title="New Clients"
                value={summaryData.newClients}
                change={0}
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                }
              />
              <ReportSummaryCard
                title="Retail Sales"
                value={`$${summaryData.retailSales.toLocaleString()}`}
                change={0}
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
                  </svg>
                }
              />
            </div>
          </section>

          {/* Charts Section */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Detailed Analytics
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Revenue Pie Chart */}
              <RevenuePieChart bookings={bookings} services={services} />

              {/* Revenue Trend Line Chart */}
              <RevenueTrendChart bookings={bookings} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Services Bar Chart */}
              <TopServicesChart bookings={bookings} services={services} />

              {/* Product Sales Bar Chart */}
              <ProductSalesChart products={products} />
            </div>
          </section>
        </div>
      </main>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={
          (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
          JSON.parse(localStorage.getItem("user") || "null")
        }
      />
    </div>
  );
};

export default BusinessReportsPage;
