import React from "react";

const PrivateHuman = () => {
  return (
    <section className="bg-[#FFFFFF] py-16 px-6">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto flex flex-col gap-10 ">
        {/* Grid Section */}
        <div className="mx-9 grid md:grid-cols-2 gap-10 items-center mb-4">
          {/* Left Image */}
          <div className="relative">
            <img
              src="/groups/group3.jpg" 
              alt="Salon Group Experience"
              className="w-full h-[500px] bg-cover rounded-2xl shadow-md"
            />
            {/* <div className="absolute inset-0 bg-[#F7E9E3]/20 rounded-2xl"></div> */}
          </div>

          {/* Right Text */}
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#3D3D3D] mb-4 tracking-widest">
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
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          {/* Grid Section */}
          <div className=" mx-9 my-4 grid md:grid-cols-2 gap-10 items-center mb-4">
            {/* Left Text */}
            <div>
              <h2 className="text-3xl md:text-4xl font-semibold text-[#3D3D3D] mb-4 tracking-widest">
                MAKE IT YOUR OWN
              </h2>
              <p className="text-[#3D3D3D]/90 text-base md:text-lg leading-relaxed">
                Whether its Bespoke Nail Art, adding vinyls to our windows or
                using our kiosks and iPads to add that personal touch, we offer
                a flexible event service with you in mind.
              </p>
            </div>

            {/* Right Image */}
            <div className="relative">
              <img
                src="/groups/group5.jpg"
                alt="Salon Experience"
                className="w-full h-[500px] object-cover rounded-2xl shadow-md"
              />
              {/* <div className="absolute inset-0 bg-[#F7E9E3]/20 rounded-2xl"></div> */}
            </div>
          </div>
        </div>

        {/* Grid Section */}
        <div className="mx-9 grid md:grid-cols-2 gap-10 items-center mb-4">
          {/* Left Image */}
          <div className="relative">
            <img
              src="/groups/group4.jpg"
              alt="Salon Group Experience"
              className="w-full h-[500px] bg-cover rounded-2xl shadow-md"
            />
            {/* <div className="absolute inset-0 bg-[#F7E9E3]/20 rounded-2xl"></div> */}
          </div>

          {/* Right Text */}
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#3D3D3D] mb-4 tracking-widest">
              Why Saloon & Nails
            </h2>
            <p className="text-[#3D3D3D]/90 text-base md:text-lg leading-relaxed">
              Every gathering at our salon is more than just a service — it’s a
              shared experience of care, connection, and confidence. Our expert
              stylists bring warmth and skill to every touch, ensuring your
              group leaves glowing inside and out.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrivateHuman;
