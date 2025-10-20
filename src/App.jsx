import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import NotFoundPage from "./components/NotFoundPage";
import ScrollToTop from "./components/ScrollToTop";
import ScrollTop from "./components/ScrollTop";
import Shop from "./pages/Shop";
import Services from "./pages/Services";
import AboutUs from "./pages/AboutUS";
import Help from "./pages/Help";


function App() {
  return (
    <Router>
      <ScrollTop/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ScrollToTop/>
    </Router>
  );
}

export default App;
