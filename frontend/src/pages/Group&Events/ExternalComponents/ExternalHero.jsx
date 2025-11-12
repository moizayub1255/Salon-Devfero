import React from "react";

const ExternalHero = () => {
  return (

      <section className="relative w-full h-[80vh] flex items-center justify-start bg-[#F7E9E3]   overflow-hidden">
        {/* Background Image */}
        <img
          src="/groups/group5.jpg"
          alt="Group Packages"
          className="absolute inset-0 w-full h-full bg-cover object-cover opacity-100  "
        />

        {/* Overlay for soft tint */}
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Text Content */}
        <div className="relative z-10 max-w-2xl px-6 md:px-12 lg:px-20">
          <h1 className="text-4xl md:text-6xl font-semibold text-white leading-snug drop-shadow-md tracking-widest">
            EXTERNAL EVENTS
          </h1>
          <p className="mt-3 text-base md:text-lg text-white/70 leading-relaxed">
            Looking for a new and exciting location to host your External event?
          </p>
          <p className="mt-1 text-base md:text-lg text-white/70 leading-relaxed">
            Saloon + Nails offers just that with our aesthetically designed spaces, flawless treatments and stress-free planning making us the ideal location to exclusively hire for your next event.
          </p>
        </div>
      </section>
    
  );
};

export default ExternalHero;