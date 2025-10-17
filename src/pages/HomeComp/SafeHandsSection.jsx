import React from "react";

const SafeHandsSection = () => {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="relative">
              <div className="bg-gradient-to-br from-[#F7E9E3] to-[#C59D5F]  overflow-hidden aspect-square">
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <img
                    src="/founder.jpg"
                    alt="Founder of Townhouse"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="absolute -top-4 -left-4 w-8 h-8 bg-[#C59D5F] rounded-full opacity-20"></div>
              <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-[#F7E9E3] rounded-full opacity-40"></div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="text-center lg:text-left">
              <div className="mb-8 lg:mb-12">
                <h2 className="text-2xl lg:text-4xl font-bold text-[#3D3D3D] tracking-[0.1em] mb-4">
                  You're in
                </h2>
                <h3 className="text-3xl lg:text-5xl font-bold text-[#C59D5F] tracking-[0.2em]">
                  SAFEHANDS
                </h3>
              </div>

              <div className="w-24 h-1 bg-[#C59D5F] mb-8 lg:mb-12 mx-auto lg:mx-0"></div>

              <div className="space-y-6 text-gray-600 leading-relaxed">
                <p className="text-lg">
                  Our Founder Juanita Huber-Millet launched Townhouse with one
                  goal: to elevate the nail salon experience.
                </p>

                <p className="text-lg">
                  We've shaped and perfected every aspect from start to finish,
                  so you can trust that our treatments will be flawless every
                  time.
                </p>
              </div>

              {/* <div className="mt-8 lg:mt-12">
                <div className="text-[#C59D5F] font-light italic">
                  — Juanita Huber-Millet
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SafeHandsSection;
