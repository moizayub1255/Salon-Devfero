import React from "react";
import { Link } from "react-router-dom";

const ExpertsSection = () => {
  return (
    <section className="bg-white py-16 lg:py-24 overflow-hidden">
      {/* overflow-hidden added to prevent horizontal scroll */}
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Side */}
          <div className="lg:w-1/2 text-center lg:text-left">
            <div className="max-w-2xl mx-auto lg:mx-0">
              <h2 className="text-4xl lg:text-6xl font-bold text-[#3D3D3D] mb-6 tracking-tight">
                BRINGING
                <br />
                <span className="text-[#C59D5F]">THE EXPERTS</span>
              </h2>

              <p className="text-lg lg:text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl">
                Our expert Nail Artists are trained in The Townhouse Way for a
                flawless treatment experience from beginning to end.
                <br />
                <br />
                With style and care advice just for you.
              </p>

              <div className="flex justify-center lg:justify-start">
                <Link
                  to="/book"
                  className="bg-[#C59D5F] text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-amber-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl inline-flex items-center gap-2"
                >
                  BOOK
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:w-1/2">
            <div className="relative">
              <div className="bg-gradient-to-br from-[#F7E9E3] to-[#C59D5F]  overflow-hidden shadow-2xl">
                <div className="aspect-square bg-gray-200 flex items-center justify-center">
                  <img
                    src="/experts.jpg"
                    alt="Townhouse Nail Experts"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="absolute top-2 right-2 w-6 h-6 bg-[#C59D5F] rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute bottom-2 left-2 w-5 h-5 bg-[#F7E9E3] rounded-full opacity-40"></div>

              <div className="absolute top-1/4 left-2 w-10 h-10 border-2 border-[#C59D5F] rounded-full opacity-30 animate-bounce"></div>
              <div
                className="absolute bottom-1/4 right-2 w-8 h-8 border-2 border-[#F7E9E3] rounded-full opacity-40 animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExpertsSection;
