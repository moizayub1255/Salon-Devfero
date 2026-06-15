import React, { useState, useEffect } from "react";
import { FaArrowRight, FaArrowLeft, FaImage } from "react-icons/fa";
import { FRONTEND_COLORS } from "../../../config/frontendColors";

const PrivateCarousel = () => {
  const images = [
    "/groups/group1.jpg",
    "/groups/group2.jpg",
    "/groups/group3.jpg",
    "/groups/group4.jpg",
    "/groups/group5.jpg",
  ];

  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [images.length]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };
  const handleNext = () => {
    setIndex((prev) => (prev + 1) % images.length);
  };

  const getVisibleImages = () => {
    if (window.innerWidth < 768) {
      return [images[index]];
    }
    return images.slice(index, index + 3).length < 3
      ? [
          ...images.slice(index),
          ...images.slice(0, 3 - images.slice(index).length),
        ]
      : images.slice(index, index + 3);
  };

  const visibleImages = getVisibleImages();

  return (
    <div
      className="relative max-w-7xl mx-auto overflow-hidden py-16 px-6"
      style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-10">
        <div
          className="p-3 rounded-xl"
          style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
        >
          <FaImage
            size={24}
            style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
          />
        </div>
        <h3
          className="text-3xl font-bold"
          style={{ color: FRONTEND_COLORS.GRAY_900 }}
        >
          Our Gallery
        </h3>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full h-[400px] mb-8">
        {visibleImages.map((img, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-2xl shadow-lg cursor-pointer transform transition-all duration-300"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <img
              src={img}
              alt={`carousel-${i}`}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                hovered === i ? "scale-110" : "scale-100"
              }`}
            />
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                hovered === i ? "opacity-20" : "opacity-0"
              }`}
              style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
            ></div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-x-1"
        style={{
          backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
          color: FRONTEND_COLORS.WHITE,
        }}
      >
        <FaArrowLeft size={20} />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl hover:translate-x-1"
        style={{
          backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
          color: FRONTEND_COLORS.WHITE,
        }}
      >
        <FaArrowRight size={20} />
      </button>

      {/* Dots */}
      <div className="flex justify-center gap-3 mt-8">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`rounded-full transition-all duration-300 cursor-pointer ${
              i === index ? "w-8 h-3" : "w-3 h-3"
            }`}
            style={{
              backgroundColor:
                i === index
                  ? FRONTEND_COLORS.PRIMARY_ACCENT
                  : FRONTEND_COLORS.GRAY_300,
            }}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default PrivateCarousel;
