import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Home from "./pages/Home";
import "./components/admin/admin-dashboard.css";
import NotFoundPage from "./components/NotFoundPage";
import AdminNotFoundPage from "./components/AdminNotFoundPage";
import AdminMarketingPage from "./pages/AdminMarketingPage";
import ScrollToTop from "./components/ScrollToTop";
import ScrollTop from "./components/ScrollTop";
import Shop from "./pages/Shop";
import GiftCards from "./pages/GiftCards";
import Services from "./pages/Services";
import AboutUs from "./pages/AboutUS";
import Help from "./pages/Help";
import Booking from "./pages/Booking";
import Contact from "./pages/Contact";
import AdminDashboard from "./admin-dashoard/AdminDashboard";
import AdminBookingsPage from "./pages/AdminBookingsPage";
import AdminStaffPage from "./pages/AdminStaffPage";
import ServicesPage from "./admin-dashoard/ServicesPage";
import AdminWalkInsPage from "./pages/AdminWalkInsPage";
import AdminCustomersPage from "./pages/AdminCustomersPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";
import AdminPaymentsPage from "./pages/AdminPaymentsPage";
import AdminInventoryPage from "./pages/AdminInventoryPage";
import AdminSalonInventoryPage from "./pages/AdminSalonInventoryPage";
import BusinessReportsPage from "./pages/BusinessReportsPage";
import ManagerInventoryPage from "./pages/ManagerInventoryPage";
import ManagerSalonInventoryPage from "./pages/ManagerSalonInventoryPage";
import ManagerDashboardPage from "./pages/ManagerDashboardPage";
import ManagerStaffPage from "./pages/ManagerStaffPage";
import ManagerLeaveRequestsPage from "./pages/ManagerLeaveRequestsPage";
import UserDashboard from "./user-dashboard/UserDashboard";
import WorkerDashboard from "./worker-dashboard/WorkerDashboard";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import GroupPackages from "./pages/Group&Events/GroupPackages";
import Packages from "./pages/Group&Events/Packages";
import PrivateEvents from "./pages/Group&Events/PrivateEvents";
import ExternalEvents from "./pages/Group&Events/ExternalEvents";
import DashboardHome from "./user-dashboard/components/DashboardHome";
import UserProfile from "./user-dashboard/components/UserProfile";
import UserBookings from "./user-dashboard/components/UserBookings";
import ClerkDebug from "./pages/ClerkDebug";
import SalonNearMe from "./pages/SalonNearMe";

import AboutGallery from "./pages/AboutGallery";
import Careers from "./pages/Careers";

function App() {
  const API_USER = import.meta.env.VITE_USER_API || "http://localhost:4002/api";
  // Protect /admin route: only allow if user is admin
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      return user && user.role && user.role.toLowerCase() === "admin";
    } catch {
      return false;
    }
  });

  const [isStaff, setIsStaff] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      return user && user.role && user.role.toLowerCase() === "staff";
    } catch {
      return false;
    }
  });

  const [isManager, setIsManager] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      return user && user.role && user.role.toLowerCase() === "manager";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const checkUser = async () => {
      try {
        const stored = localStorage.getItem("user");
        const token = stored ? JSON.parse(stored).token : null;
        if (!token) {
          setIsAdmin(false);
          setIsStaff(false);
          return;
        }

        const res = await fetch(`${API_USER}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          setIsAdmin(false);
          setIsStaff(false);
          return;
        }

        // safe json parse
        const body = await res.json();
        const role = (body.user && body.user.role) || "";
        setIsAdmin(role.toLowerCase() === "admin");
        setIsStaff(role.toLowerCase() === "staff");
        setIsManager(role.toLowerCase() === "manager");
      } catch (error) {
        console.error(error);
      }
    };

    checkUser();
  }, []);

  // Listen for local user changes so sign-in updates protected routes immediately
  useEffect(() => {
    const updateFromLocalStorage = () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        setIsAdmin(
          !!(user && user.role && user.role.toLowerCase() === "admin"),
        );
        setIsStaff(
          !!(user && user.role && user.role.toLowerCase() === "staff"),
        );
        setIsManager(
          !!(user && user.role && user.role.toLowerCase() === "manager"),
        );
      } catch (e) {
        setIsAdmin(false);
        setIsStaff(false);
        setIsManager(false);
      }
    };

    updateFromLocalStorage();
    window.addEventListener("userChanged", updateFromLocalStorage);
    return () =>
      window.removeEventListener("userChanged", updateFromLocalStorage);
  }, []);

  return (
    <Router>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/gift-cards" element={<GiftCards />} />
        <Route path="/services" element={<Services />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/debug-clerk" element={<ClerkDebug />} />

        <Route
          path="/admin"
          element={
            isAdmin ? <AdminDashboard /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/bookings"
          element={
            isAdmin ? <AdminBookingsPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/staff"
          element={
            isAdmin ? <AdminStaffPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/walk-ins"
          element={
            isAdmin ? <AdminWalkInsPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/customers"
          element={
            isAdmin ? <AdminCustomersPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/reports"
          element={
            isAdmin ? (
              <BusinessReportsPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route
          path="/admin/payments"
          element={
            isAdmin ? <AdminPaymentsPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/service"
          element={
            isAdmin ? <ServicesPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/marketing"
          element={
            isAdmin ? <AdminMarketingPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/inventory"
          element={
            isAdmin ? <AdminInventoryPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/inventory/sale"
          element={
            isAdmin ? <AdminInventoryPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/admin/inventory/salon"
          element={
            isAdmin ? (
              <AdminSalonInventoryPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route
          path="/admin/settings"
          element={
            isAdmin ? <AdminSettingsPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/worker-dashboard"
          element={
            isStaff ? <WorkerDashboard /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/manager-dashboard"
          element={
            isManager ? (
              <ManagerDashboardPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route
          path="/manager/staff"
          element={
            isManager ? <ManagerStaffPage /> : <Navigate to="/signin" replace />
          }
        />
        <Route
          path="/manager/leave"
          element={
            isManager ? (
              <ManagerLeaveRequestsPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route
          path="/manager/inventory"
          element={
            isManager ? (
              <ManagerInventoryPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route
          path="/manager/inventory/sale"
          element={
            isManager ? (
              <ManagerInventoryPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route
          path="/manager/inventory/salon"
          element={
            isManager ? (
              <ManagerSalonInventoryPage />
            ) : (
              <Navigate to="/signin" replace />
            )
          }
        />
        <Route path="/user-dashboard/*" element={<UserDashboard />}>
          <Route index element={<DashboardHome />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="bookings" element={<UserBookings />} />
        </Route>
        <Route
          path="/groups-events/group-packages"
          element={<GroupPackages />}
        />
        <Route path="/groups-events/packages" element={<Packages />} />
        <Route path="/groups-events/private" element={<PrivateEvents />} />
        <Route path="/groups-events/external" element={<ExternalEvents />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/about/gallery" element={<AboutGallery />} />
        <Route path="/about/careers" element={<Careers />} />
        <Route path="/help" element={<Help />} />
        <Route path="/find-salon/near-me" element={<SalonNearMe />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ScrollToTop />
    </Router>
  );
}

export default App;
