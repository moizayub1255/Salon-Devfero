import React, { useState, useEffect } from "react";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";

const PrivateCarousel = () => {
  const images = [
    "/groups/group1.jpg",
    "/groups/group2.jpg",
    "/groups/group3.jpg",
    "/groups/group4.jpg",
    "/groups/group5.jpg",
    // "/groups/group6.jpg",
  ];

  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(null);

  // Auto slide every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [images.length]);

  // Manual navigation
  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };
  const handleNext = () => {
    setIndex((prev) => (prev + 1) % images.length);
  };

  // visible images — 3 desktop, 1 mobile
  const getVisibleImages = () => {
    if (window.innerWidth < 768) {
      return [images[index]];
    }
    return images.slice(index, index + 3).length < 3
      ? [...images.slice(index), ...images.slice(0, 3 - images.slice(index).length)]
      : images.slice(index, index + 3);
  };

  const visibleImages = getVisibleImages();

  return (
    <div className="relative max-w-7xl mx-auto overflow-hidden py-10 bg-white">
      {/* Image Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full h-[400px]">
        {visibleImages.map((img, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-xl shadow-md cursor-pointer transform transition-transform duration-300"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <img
              src={img}
              alt={`carousel-${i}`}
              className={`w-full h-full object-cover rounded-xl transition-transform duration-500 ${
                hovered === i ? "scale-105" : "scale-100"
              }`}
            />
            <div className="absolute inset-0 bg-[#F7E9E3]/10 rounded-xl"></div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-[#F7E9E3] text-[#3D3D3D] px-4 py-2 rounded-md shadow-md hover:bg-[#C59D5F] hover:text-white transition"
      >
        <FaArrowLeft size={20} />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#F7E9E3] text-[#3D3D3D] px-4 py-2 rounded-md shadow-md hover:bg-[#C59D5F] hover:text-white transition"
      >
        <FaArrowRight size={20} />
      </button>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-6">
        {images.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full transition-colors duration-300 ${
              i === index ? "bg-[#C59D5F]" : "bg-gray-300"
            }`}
          ></span>
        ))}
      </div>
    </div>
  );
};

export default PrivateCarousel;