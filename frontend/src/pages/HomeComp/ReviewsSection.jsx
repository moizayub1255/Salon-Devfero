import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FRONTEND_COLORS } from "../../config/frontendColors";

const ReviewsSection = () => {
  const reviews = [
    {
      id: 1,
      rating: 5,
      text: "The best nail salon I've ever visited. Professional service and flawless results every time.",
      author: "Elena Chavdarova",
    },
    {
      id: 2,
      rating: 5,
      text: "Almost four years and counting. The BIAB with gel colour never chips. Friendly team.",
      author: "Sarah Jane Thoms",
    },
    {
      id: 3,
      rating: 5,
      text: "Anastasia did a wonderful job. They offer tea or coffee while you wait.",
      author: "Jessica Hadeshian",
    },
    {
      id: 4,
      rating: 5,
      text: "Attention to detail is unmatched. My nails last for weeks without any issues.",
      author: "Maria Rodriguez",
    },
    {
      id: 5,
      rating: 5,
      text: "Clean, hygienic, and professional. The best investment in self-care I've made.",
      author: "Sophie Williams",
    },
    {
      id: 6,
      rating: 5,
      text: "Exceptional service from start to finish. Highly recommend to everyone.",
      author: "Emma Thompson",
    },
    {
      id: 7,
      rating: 5,
      text: "The technicians are true artists. Every visit exceeds my expectations.",
      author: "Olivia Martinez",
    },
    {
      id: 8,
      rating: 5,
      text: "Worth every penny. The quality and longevity of their work is outstanding.",
      author: "Isabella White",
    },
  ];

  // Split reviews into two rows
  const row1Reviews = [...reviews];
  const row2Reviews = [...reviews];

  // Duplicate reviews for seamless scrolling
  const duplicatedRow1 = [...row1Reviews, ...row1Reviews];
  const duplicatedRow2 = [...row2Reviews, ...row2Reviews];

  return (
    <section
      style={{
        padding: "64px 16px",
        background: `linear-gradient(to bottom right, ${FRONTEND_COLORS.WHITE}, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG})`,
        overflow: "hidden",
      }}
    >
      <div className="container mx-auto px-4 mb-12">
        <div className="text-center mb-12 lg:mb-16">
          <h1
            style={{
              fontSize: "clamp(32px, 5vw, 48px)",
              fontWeight: "bold",
              color: "#3D3D3D",
              marginBottom: "16px",
            }}
          >
            Client Reviews
          </h1>
          <div
            style={{
              width: "80px",
              height: "4px",
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
              margin: "0 auto",
            }}
          ></div>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
            What our clients say about their experience
          </p>
        </div>
      </div>

      {/* Row 1 - Right to Left */}
      <div className="relative mb-8 overflow-hidden">
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "128px",
            zIndex: 10,
            background: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, transparent)`,
            pointerEvents: "none",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: "128px",
            zIndex: 10,
            background: `linear-gradient(to left, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, transparent)`,
            pointerEvents: "none",
          }}
        ></div>

        <div className="animate-scroll-right-to-left inline-flex gap-6">
          {duplicatedRow1.map((review, idx) => (
            <div
              key={`row1-${review.id}-${idx}`}
              className="w-80 flex-shrink-0 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100"
            >
              <div className="p-5">
                {/* Stars */}
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      style={{
                        width: "16px",
                        height: "16px",
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                        fill: "currentColor",
                      }}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-gray-600 leading-relaxed text-sm mb-4 line-clamp-3">
                  "{review.text}"
                </p>

                {/* Author */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-[#3D3D3D] font-semibold text-sm">
                    {review.author}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2 - Left to Right */}
      <div className="relative overflow-hidden">
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "128px",
            zIndex: 10,
            background: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, transparent)`,
            pointerEvents: "none",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: "128px",
            zIndex: 10,
            background: `linear-gradient(to left, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, transparent)`,
            pointerEvents: "none",
          }}
        ></div>

        <div className="animate-scroll-left-to-right inline-flex gap-6">
          {duplicatedRow2.map((review, idx) => (
            <div
              key={`row2-${review.id}-${idx}`}
              className="w-80 flex-shrink-0 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100"
            >
              <div className="p-5">
                {/* Stars */}
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      style={{
                        width: "16px",
                        height: "16px",
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                        fill: "currentColor",
                      }}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-gray-600 leading-relaxed text-sm mb-4 line-clamp-3">
                  "{review.text}"
                </p>

                {/* Author */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-[#3D3D3D] font-semibold text-sm">
                    {review.author}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes scrollRightToLeft {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes scrollLeftToRight {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }

        .animate-scroll-right-to-left {
          animation: scrollRightToLeft 25s linear infinite;
        }

        .animate-scroll-left-to-right {
          animation: scrollLeftToRight 25s linear infinite;
        }

        .animate-scroll-right-to-left:hover,
        .animate-scroll-left-to-right:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

export default ReviewsSection;
