import React from "react";
import { FRONTEND_COLORS } from "../../../config/frontendColors";
import { FaStar } from "react-icons/fa";

const PrivateHero = () => {
  return (
    <section
      className="relative w-full h-[80vh] flex items-center justify-start overflow-hidden"
      style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG }}
    >
      {/* Background Image */}
      <img
        src="/groups/group3.jpg"
        alt="Group Packages"
        className="absolute inset-0 w-full h-full object-cover opacity-90"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/50 to-black/30"></div>

      {/* Decorative Element */}
      <div className="absolute top-20 right-10 md:right-20 opacity-20">
        <FaStar size={80} color={FRONTEND_COLORS.PRIMARY_ACCENT} />
      </div>

      {/* Text Content */}
      <div className="relative z-10 max-w-2xl px-6 md:px-12 lg:px-20">
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-1 h-12"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
          ></div>
          <h1
            className="text-5xl md:text-7xl font-bold text-white leading-snug tracking-wider"
            style={{ textShadow: "2px 2px 8px rgba(0,0,0,0.5)" }}
          >
            PRIVATE EVENTS
          </h1>
        </div>
        <p className="mt-6 text-lg md:text-xl text-white/85 leading-relaxed font-light">
          Looking for a new and exciting location to host your private event?
        </p>
        <p className="mt-3 text-lg md:text-xl text-white/85 leading-relaxed font-light">
          Saloon + Nails offers just that with our aesthetically designed
          spaces, flawless treatments and stress-free planning making us the
          ideal location to exclusively hire for your next event.
        </p>
      </div>
    </section>
  );
};

export default PrivateHero;
