import React from "react";
import { useNavigate } from "react-router-dom";
import { FRONTEND_COLORS } from "../../config/frontendColors";
import { Calendar, Scissors } from "lucide-react";

const HeroCarousel = () => {
  const navigate = useNavigate();

  const handleBooking = () => {
    navigate("/booking");
  };

  const handleServices = () => {
    navigate("/services");
  };

  return (
    <section className="relative w-full overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-[100svh] object-cover"
      >
        <source src="/salon.mp4" type="video/mp4" />
      </video>

      {/* Light Overlay */}
      <div className="absolute inset-0 bg-black/20"></div>

      {/* Content */}
      <div className="absolute inset-0 z-20 flex items-center">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
          <div className="max-w-3xl text-white">
            {/* Subtitle */}
            <p
              className="uppercase tracking-[6px] text-sm mb-5"
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            >
              Luxury Hair & Beauty
            </p>

            {/* Heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black leading-tight mb-6">
              EXPERIENCE <br /> TRUE LUXURY
            </h1>

            {/* Description */}
            <p className="text-lg lg:text-xl text-gray-200 leading-relaxed max-w-2xl mb-8">
              Step into elegance with premium salon services, expert stylists,
              and a luxury experience crafted just for you.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={handleBooking}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                  color: "white",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                }
                onMouseLeave={(e) =>
                  (e.target.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT)
                }
              >
                <Calendar size={20} />
                BOOK APPOINTMENT
              </button>

              <button
                onClick={handleServices}
                className="inline-flex items-center justify-center gap-2 border border-white/30 backdrop-blur-md hover:bg-white hover:text-black px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 text-white"
              >
                <Scissors size={20} />
                VIEW SERVICES
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      {/* <div className="absolute bottom-8 left-10 z-20 hidden lg:flex flex-col items-center text-white">
        <span className="text-xs tracking-[4px] mb-3">SCROLL</span>

        <div className="w-[1px] h-20 bg-white/30 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-10 bg-[#C59D5F] animate-bounce"></div>
        </div>
      </div> */}
    </section>
  );
};

export default HeroCarousel;
