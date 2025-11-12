import React from "react";

const GroupHuman2 = () => {
  return (
    <section className="bg-[#ffffff] pb-6 px-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Grid Section */}
        <div className=" mx-9 my-4 grid md:grid-cols-2 gap-10 items-center">
          {/* Left Text */}
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#3D3D3D] mb-4">
              Beauty in Every Detail
            </h2>
            <p className="text-[#3D3D3D]/90 text-base md:text-lg leading-relaxed">
              Our salon is where elegance meets comfort. Every service, from
              hairstyling to nail art, is crafted with precision and care to
              bring out your natural glow. Whether it’s a group celebration or
              an intimate self-care day, we make every moment beautiful.
            </p>
          </div>

          {/* Right Image */}
          <div className="relative">
            <img
              src="/groups/group1.jpg"
              alt="Salon Experience"
              className="w-full h-[400px] object-cover rounded-2xl shadow-md"
            />
            {/* <div className="absolute inset-0 bg-[#F7E9E3]/20 rounded-2xl"></div> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default GroupHuman2;
