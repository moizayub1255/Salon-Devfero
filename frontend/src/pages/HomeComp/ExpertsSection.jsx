import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";

const ExpertsSection = () => {
  return (
    <section className="relative bg-[#faf7f2] py-20 lg:py-28 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-[#C59D5F]/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-[#C59D5F]/10 text-[#C59D5F] px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-[#C59D5F]/20">
              <Sparkles size={16} />
              Premium Nail Experience
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-7xl font-black text-[#2c2c2c] leading-tight tracking-tight mb-6">
              Bringing
              <br />
              <span className="text-[#C59D5F] relative inline-block">
                The Experts
                <span className="absolute -bottom-2 left-0 w-full h-2 bg-[#C59D5F]/20 rounded-full"></span>
              </span>
            </h2>

            <p className="text-gray-600 text-lg lg:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10">
              Our expert Nail Artists are trained in{" "}
              <span className="font-semibold text-[#2c2c2c]">
                The Townhouse Way
              </span>{" "}
              to deliver a flawless treatment experience from beginning to end.
              <br />
              <br />
              Personalized style advice, luxury care, and nails so good your
              hands might start taking selfies themselves.
            </p>

            <div className="flex justify-center lg:justify-start">
              <Link
                to="/book"
                className="group bg-[#C59D5F] hover:bg-[#b78b48] text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center gap-3 hover:scale-105"
              >
                BOOK APPOINTMENT
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </Link>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative flex justify-center">
            {/* Decorative Border */}
            <div className="absolute inset-0 rounded-[40px] border border-[#C59D5F]/20 scale-105"></div>

            {/* Floating Cards */}
            

            

            {/* Main Image Card */}
            <div className="relative w-full max-w-xl rounded-[40px] overflow-hidden shadow-2xl group">
              <div className="absolute inset-0 bg-gradient-to-tr from-black/10 to-transparent z-10"></div>

              <img
                src="/experts.jpg"
                alt="Townhouse Nail Experts"
                className="w-full h-[500px] object-cover group-hover:scale-105 transition-transform duration-700"
              />

              {/* Overlay */}
              <div className="absolute bottom-0 left-0 right-0 z-20 p-6 bg-gradient-to-t from-black/70 to-transparent">
                <h3 className="text-white text-2xl font-bold mb-2">
                  Beauty Meets Perfection
                </h3>
                <p className="text-gray-200 text-sm">
                  Designed for elegance, crafted by professionals.
                </p>
              </div>
            </div>

            {/* Decorative Glow */}
            <div className="absolute -z-10 w-[400px] h-[400px] bg-[#C59D5F]/20 rounded-full blur-3xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExpertsSection;