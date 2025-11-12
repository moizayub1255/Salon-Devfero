import React from "react";

const GroupHero = () => {
  return (

      <section className="relative w-full h-[80vh] flex items-center justify-start bg-[#F7E9E3]   overflow-hidden">
        {/* Background Image */}
        <img
          src="/groups/group1.jpg"
          alt="Group Packages"
          className="absolute inset-0 w-full h-full object-cover opacity-100  "
        />

        {/* Overlay for soft tint */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Text Content */}
        <div className="relative z-10 max-w-2xl px-6 md:px-12 lg:px-20">
          <h1 className="text-3xl md:text-4xl font-semibold text-white leading-snug drop-shadow-md">
            Group Packages for Every Celebration
          </h1>
          <p className="mt-4 text-base md:text-lg text-white/70 leading-relaxed">
            Whether it’s a bridal shower, birthday bash, or a friends’ pampering day, 
            our salon offers tailored group experiences filled with luxury, laughter, 
            and relaxation — because every moment deserves a touch of elegance.
          </p>
        </div>
      </section>
    
  );
};

export default GroupHero;