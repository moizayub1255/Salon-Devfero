import React from "react";
import Header from "../components/Header";
import Navigation from "../components/Navigation";
import HeroCarousel from "../components/HeroCarousel";
import Footer from "../components/Footer";
import ExpertsSection from "./ExpertsSection";

const Home = () => {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <Header />
      <Navigation />
      <main >
        <HeroCarousel />
        <ExpertsSection/>
      </main>
      <Footer/>
    </div>
  );
};

export default Home;
