import { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Home from "./pages/Home";
import NotFoundPage from "./components/NotFoundPage";
import ScrollToTop from "./components/ScrollToTop";
import ScrollTop from "./components/ScrollTop";
import Shop from "./pages/Shop";
import Services from "./pages/Services";
import AboutUs from "./pages/AboutUS";
import Help from "./pages/Help";
import Booking from "./pages/Booking";
import AdminDashboard from "./admin-dashoard/AdminDashboard";
import AdminLogin from "./admin-dashoard/AdminLogin";
import UserDashboard from "./user-dashboard/UserDashboard";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";

function App() {
  // Protect /admin route: only allow if user is admin
   const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      return user && user.role && user.role.toLowerCase() === 'admin';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await fetch('/api/user').then((res) => res.json());
        setIsAdmin(user.role === 'admin');
      } catch (error) {
        console.error(error);
      }
    };

    checkUser();
  }, []);
  
  return (
    <Router>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/services" element={<Services />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/admin"
          element={
            isAdmin ? <AdminDashboard /> : <Navigate to="/signin" replace />
          }
        />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/user-dashboard" element={<UserDashboard />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ScrollToTop />
    </Router>
  );
}

export default App;
