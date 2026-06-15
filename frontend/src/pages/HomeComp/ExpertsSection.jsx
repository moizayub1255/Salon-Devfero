import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import { FRONTEND_COLORS } from "../../config/frontendColors";

const ExpertsSection = () => {
  return (
    <section
      className="relative py-20 lg:py-28 overflow-hidden"
      style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG }}
    >
      {/* Background Glow */}
      <div
        className="absolute top-0 left-0 w-72 h-72 rounded-full blur-3xl"
        style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1a` }}
      ></div>
      <div
        className="absolute bottom-0 right-0 w-80 h-80 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(236, 122, 177, 0.2)" }}
      ></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-6 border"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1a`,
                color: FRONTEND_COLORS.PRIMARY_ACCENT,
                borderColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}33`,
              }}
            >
              <Sparkles size={16} />
              Premium Nail Experience
            </div>

            <h2
              className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight tracking-tight mb-6"
              style={{ color: FRONTEND_COLORS.GRAY_700 }}
            >
              Bringing
              <br />
              <span
                className="relative inline-block"
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              >
                The Experts
                <span
                  className="absolute -bottom-2 left-0 w-full h-2 rounded-full"
                  style={{
                    backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}33`,
                  }}
                ></span>
              </span>
            </h2>

            <p className="text-gray-600 text-lg lg:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10">
              Our expert Nail Artists are trained in{" "}
              <span
                className="font-semibold"
                style={{ color: FRONTEND_COLORS.GRAY_700 }}
              >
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
                className="group text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center gap-3 hover:scale-105"
                style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT)
                }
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
            <div
              className="absolute inset-0 rounded-[40px] border scale-105"
              style={{ borderColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}33` }}
            ></div>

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
            <div
              className="absolute -z-10 w-[400px] h-[400px] rounded-full blur-3xl"
              style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}40` }}
            ></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExpertsSection;
