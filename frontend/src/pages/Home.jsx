import React from "react";
import Header from "../components/Header";
import Navigation from "../components/Navigation";
import HeroCarousel from "./HomeComp/HeroCarousel";
import Footer from "../components/Footer";
import ExpertsSection from "./HomeComp/ExpertsSection";
import FindUs from "./HomeComp/FindUs";
import ServicesGrid from "./HomeComp/ServicesGrid";
import SafeHandsSection from "./HomeComp/SafeHandsSection";
import ReviewsSection from "./HomeComp/ReviewsSection";
import Faqs from "./HomeComp/Faqs";

const Home = () => {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <Header />
      <Navigation />
      <main >
        <HeroCarousel />
        <ExpertsSection/>
        <FindUs/>
        <ServicesGrid/>
        <SafeHandsSection/>
        <ReviewsSection/>
        <Faqs/>
      </main>
      <Footer/>
    </div>
  );
};

export default Home;
