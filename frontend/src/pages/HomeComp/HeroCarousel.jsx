import React, { useState, useEffect } from "react";

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      image: "/hero1.jpg",
      title: "40+ SALONS GLOBALLY",
      description: "Experience world-class styling at our luxury salons across the globe.",
      buttonText: "FIND YOUR SALON",
    },
    {
      id: 2,
      image: "/hero2.jpg",
      title: "PREMIUM SERVICES",
      description: "Pamper yourself with our professional beauty and grooming services.",
      buttonText: "BOOK NOW",
    },
    {
      id: 3,
      image: "/hero3.webp",
      title: "EXCLUSIVE PRODUCTS",
      description: "Discover our signature hair and beauty products designed for perfection.",
      buttonText: "SHOP NOW",
    },
    {
      id: 4,
      image: "/hero4.jpg",
      title: "EXPERT STYLISTS",
      description: "Our skilled stylists bring your dream look to life with precision and care.",
      buttonText: "MEET OUR TEAM",
    },
    {
      id: 5,
      image: "/hero5.jpg",
      title: "LUXURY EXPERIENCE",
      description: "Step into elegance and enjoy a truly relaxing salon journey.",
      buttonText: "DISCOVER MORE",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="relative h-[70vh] overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            className="w-full h-full bg-cover bg-center relative"
            style={{
              backgroundImage: `url(${slide.image})`,
              backgroundColor: "#F7E9E3",
            }}
          >
            <div className="absolute inset-0 bg-black opacity-70"></div>

            <div className="relative z-10 h-full flex flex-col items-center justify-center text-white text-center px-4">
              <h2 className="text-4xl lg:text-7xl font-bold mb-4">
                {slide.title}
              </h2>

              <p className="max-w-2xl text-lg lg:text-xl mb-8 text-gray-200">
                {slide.description}
              </p>

              <button className="bg-[#C59D5F] cursor-pointer text-white px-8 py-3 rounded-full font-semibold text-lg hover:bg-amber-600 transition-colors">
                {slide.buttonText}
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentSlide ? "bg-[#C59D5F]" : "bg-white"
            }`}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
