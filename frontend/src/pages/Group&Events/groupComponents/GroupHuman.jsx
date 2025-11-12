import React from "react";

const  GroupHuman = () => {
  return (
      <section className="bg-[#FFFFFF] py-16 px-6">
        {/* Main Container */}
        <div className="max-w-7xl mx-auto flex flex-col gap-10">
          {/* Grid Section */}
          <div className="mx-9 grid md:grid-cols-2 gap-10 items-center">
            {/* Left Image */}
            <div className="relative">
              <img
                src="/groups/group2.jpg" 
                alt="Salon Group Experience"
                className="w-full h-[400px] bg-cover rounded-2xl shadow-md"
              />
              <div className="absolute inset-0 bg-[#F7E9E3]/20 rounded-2xl"></div>
            </div>

            {/* Right Text */}
            <div>
              <h2 className="text-3xl md:text-4xl font-semibold text-[#3D3D3D] mb-4">
                The Human Touch of Beauty
              </h2>
              <p className="text-[#3D3D3D]/90 text-base md:text-lg leading-relaxed">
                Every gathering at our salon is more than just a service — it’s a
                shared experience of care, connection, and confidence. Our expert
                stylists bring warmth and skill to every touch, ensuring your
                group leaves glowing inside and out.
              </p>
            </div>
          </div>

          {/* Full-width Image Below Grid */}
          <div className="relative bg-[#F7E9E3] my-7">
            <img
              src="/groups/group2.jpg"
              alt="Salon Group Celebration"
              className="w-full h-auto bg-cover rounded-2xl shadow-md"
            />
          </div>
        </div>
      </section>
  );
};

export default GroupHuman;
