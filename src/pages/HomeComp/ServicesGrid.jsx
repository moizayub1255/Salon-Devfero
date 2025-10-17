import React from "react";
import { Link } from "react-router-dom";

const ServicesGrid = () => {
  const services = [
    {
      title: "OUR SERVICES",
      buttonText: "MORE",
      image: "/grid1.webp",
      path: "/services",
    },
    {
      title: "LOOKBOOK",
      buttonText: "MORE",
      image: "/grid2.webp",
      path: "/lookbook",
    },
    {
      title: "FIND A SALON",
      buttonText: "FIND",
      image: "/grid3.jpeg",
      path: "/find-salon",
    },
  ];

  const handleImageError = (e) => {
    const serviceIndex = parseInt(e.target.dataset.index);
    e.target.src = services[serviceIndex].fallbackImage;
  };

  return (
    <section className="mt-2 mb-4  bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 ">
          {services.map((service, index) => (
            <div key={index} className="flex flex-col">
              <Link
                to={service.path}
                className="flex-1 group relative block overflow-hidden"
              >
                <div className="aspect-square relative">
                  <img
                    src={service.image}
                    alt={service.title}
                    data-index={index}
                    onError={handleImageError}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-black opacity-30 group-hover:opacity-30 transition-opacity duration-500"></div>
                </div>

                <div className="absolute bottom-4 left-0 right-0 flex flex-col sm:flex-row justify-between items-center gap-3 px-4 text-white">
                  <h3 className="text-2xl lg:text-3xl text-white font-bold uppercase tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
                    {service.title}
                  </h3>

                  <Link
                    to={service.path}
                    className="bg-[#C59D5F] text-white px-5 lg:px-6 py-2 lg:py-3  font-semibold text-sm lg:text-base hover:bg-amber-600 transition-all uppercase tracking-wide shadow-md"
                  >
                    {service.buttonText}
                  </Link>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesGrid;
