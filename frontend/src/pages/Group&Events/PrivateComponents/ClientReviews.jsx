import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

const ClientReviews = () => {
  const reviews = [
    {
      id: 1,
      name: "Sarah Ahmed",
      text: "“This service was amazing! Everything was handled professionally and exceeded my expectations.”",
    },
    {
      id: 2,
      name: "John Doe",
      text: "“Absolutely loved the experience. The team was friendly and very responsive.”",
    },
    {
      id: 3,
      name: "Ayesha Khan",
      text: "“Highly recommended! Great attention to detail and top-notch customer service.”",
    },
  ];

  const [current, setCurrent] = useState(0);

  // Auto slide every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % reviews.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [reviews.length]);

  const nextReview = () => setCurrent((prev) => (prev + 1) % reviews.length);
  const prevReview = () =>
    setCurrent((prev) => (prev - 1 + reviews.length) % reviews.length);

  return (
    <div className="w-full bg-[#F7E9E3] py-20 flex flex-col items-center justify-center text-center">
      <h1 className="text-3xl font-semibold mb-6">Client Reviews</h1>

      <div className="max-w-2xl mx-auto px-6">
        <p className="text-lg italic text-gray-700 transition-all duration-500 ease-in-out">
          {reviews[current].text}
        </p>
        <span className="block mt-4 text-gray-800 font-medium">
          — {reviews[current].name}
        </span>

        {/* Buttons below review */}
        <div className="flex justify-between items-center mt-8 px-10">
          <button
            onClick={prevReview}
            className="p-3 bg-white/80 rounded-full shadow cursor-pointer hover:bg-white transition"
          >
            <FaArrowLeft className="text-gray-800" />
          </button>

          <button
            onClick={nextReview}
            className="p-3 bg-white/80 rounded-full shadow cursor-pointer hover:bg-white transition"
          >
            <FaArrowRight className="text-gray-800" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientReviews;