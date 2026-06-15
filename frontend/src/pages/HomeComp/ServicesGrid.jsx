import React from "react";
import { Link } from "react-router-dom";
import { FRONTEND_COLORS } from "../../config/frontendColors";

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

  return (
    <section className="w-full bg-white overflow-hidden">
      <div className="flex flex-row w-full">
        {services.map((service, index) => (
          <Link
            key={index}
            to={service.path}
            className="relative group block h-[420px] lg:h-[500px] flex-1 overflow-hidden"
          >
            {/* Image */}
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-all duration-500" />
            {/* Content */}
            <div className="absolute bottom-0 left-0 w-full p-5 lg:p-8 z-10">
              <h2 className="text-white text-xl md:text-2xl lg:text-3xl font-bold uppercase leading-tight drop-shadow-lg">
                {service.title}
              </h2>
              <button
                style={{
                  marginTop: "12px",
                  backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                  color: FRONTEND_COLORS.WHITE,
                  padding: "8px 20px",
                  textTransform: "uppercase",
                  letterSpacing: "0.125em",
                  fontWeight: 600,
                  fontSize: "14px",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.3s",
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
                {service.buttonText}
              </button>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ServicesGrid;
