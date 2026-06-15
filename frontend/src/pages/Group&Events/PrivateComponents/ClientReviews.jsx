import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaArrowRight, FaStar, FaQuoteLeft } from "react-icons/fa";
import { FRONTEND_COLORS } from "../../../config/frontendColors";

const ClientReviews = () => {
  const reviews = [
    {
      id: 1,
      name: "Sarah Ahmed",
      text: "This service was amazing! Everything was handled professionally and exceeded my expectations.",
      rating: 5,
    },
    {
      id: 2,
      name: "John Doe",
      text: "Absolutely loved the experience. The team was friendly and very responsive.",
      rating: 5,
    },
    {
      id: 3,
      name: "Ayesha Khan",
      text: "Highly recommended! Great attention to detail and top-notch customer service.",
      rating: 5,
    },
  ];

  const [current, setCurrent] = useState(0);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimate(true);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % reviews.length);
        setAnimate(false);
      }, 300);
    }, 10000);
    return () => clearInterval(interval);
  }, [reviews.length]);

  const nextReview = () => {
    setAnimate(true);
    setTimeout(() => {
      setCurrent((prev) => (prev + 1) % reviews.length);
      setAnimate(false);
    }, 300);
  };
  const prevReview = () => {
    setAnimate(true);
    setTimeout(() => {
      setCurrent((prev) => (prev - 1 + reviews.length) % reviews.length);
      setAnimate(false);
    }, 300);
  };

  const review = reviews[current];

  return (
    <div
      className="w-full py-20 flex flex-col items-center justify-center text-center px-6"
      style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG }}
    >
      {/* Header */}
      <div className="mb-12">
        <h2
          className="text-4xl md:text-5xl font-bold mb-3"
          style={{ color: FRONTEND_COLORS.GRAY_900 }}
        >
          What Our Clients Say
        </h2>
        <div
          className="w-20 h-1 mx-auto rounded-full"
          style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
        ></div>
      </div>

      {/* Review Card */}
      <div className="max-w-3xl mx-auto">
        <div
          className="rounded-3xl shadow-xl p-12 relative"
          style={{
            backgroundColor: FRONTEND_COLORS.WHITE,
            opacity: animate ? 0.5 : 1,
            transform: animate ? "scale(0.95)" : "scale(1)",
            transition: "all 300ms ease-in-out",
          }}
        >
          {/* Quote Icon */}
          <div className="absolute top-8 left-8">
            <FaQuoteLeft
              size={40}
              style={{
                color: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT,
              }}
            />
          </div>

          {/* Stars */}
          <div className="flex justify-center gap-2 mb-6">
            {Array.from({ length: review.rating }).map((_, i) => (
              <FaStar
                key={i}
                size={24}
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              />
            ))}
          </div>

          {/* Review Text */}
          <p
            className="text-2xl md:text-3xl italic font-light leading-relaxed mb-8"
            style={{ color: FRONTEND_COLORS.GRAY_700 }}
          >
            "{review.text}"
          </p>

          {/* Reviewer Name */}
          <p
            className="text-xl font-semibold"
            style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
          >
            — {review.name}
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-center items-center gap-6 mt-12">
          <button
            onClick={prevReview}
            className="p-4 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl"
            style={{
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
              color: FRONTEND_COLORS.WHITE,
            }}
          >
            <FaArrowLeft size={20} />
          </button>

          {/* Dots */}
          <div className="flex gap-3">
            {reviews.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className="rounded-full transition-all duration-300"
                style={{
                  width: current === i ? "24px" : "10px",
                  height: "10px",
                  backgroundColor:
                    current === i
                      ? FRONTEND_COLORS.PRIMARY_ACCENT
                      : FRONTEND_COLORS.GRAY_300,
                }}
              ></button>
            ))}
          </div>

          <button
            onClick={nextReview}
            className="p-4 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl"
            style={{
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
              color: FRONTEND_COLORS.WHITE,
            }}
          >
            <FaArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientReviews;
