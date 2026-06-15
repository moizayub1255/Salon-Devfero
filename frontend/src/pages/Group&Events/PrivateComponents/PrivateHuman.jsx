import React from "react";
import { FRONTEND_COLORS } from "../../../config/frontendColors";
import { FaHeart, FaPalette, FaUsers } from "react-icons/fa";

const PrivateHuman = () => {
  const sections = [
    {
      id: 1,
      title: "The Human Touch of Beauty",
      icon: FaHeart,
      text: "Every gathering at our salon is more than just a service — it's a shared experience of care, connection, and confidence. Our expert stylists bring warmth and skill to every touch, ensuring your group leaves glowing inside and out.",
      image: "/groups/group3.jpg",
      imageFirst: true,
    },
    {
      id: 2,
      title: "Make It Your Own",
      icon: FaPalette,
      text: "Whether it's Bespoke Nail Art, adding vinyls to our windows or using our kiosks and iPads to add that personal touch, we offer a flexible event service with you in mind.",
      image: "/groups/group5.jpg",
      imageFirst: false,
    },
    {
      id: 3,
      title: "Why Saloon & Nails",
      icon: FaUsers,
      text: "Every gathering at our salon is more than just a service — it's a shared experience of care, connection, and confidence. Our expert stylists bring warmth and skill to every touch, ensuring your group leaves glowing inside and out.",
      image: "/groups/group4.jpg",
      imageFirst: true,
    },
  ];

  return (
    <section
      className="py-20 px-6"
      style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-20">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div
              key={section.id}
              className="grid md:grid-cols-2 gap-12 items-center"
            >
              {/* Image */}
              <div
                className={`relative group ${!section.imageFirst ? "md:order-2" : ""}`}
              >
                <div
                  className="absolute inset-0 rounded-3xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500"
                  style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                ></div>
                <img
                  src={section.image}
                  alt={section.title}
                  className="w-full h-[500px] object-cover rounded-3xl shadow-xl group-hover:shadow-2xl transition-all duration-500 relative z-10"
                />
              </div>

              {/* Text */}
              <div className={section.imageFirst ? "" : "md:order-1"}>
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="p-4 rounded-2xl"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT,
                    }}
                  >
                    <Icon
                      size={28}
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    />
                  </div>
                  <h2
                    className="text-4xl md:text-5xl font-bold tracking-tight"
                    style={{ color: FRONTEND_COLORS.GRAY_900 }}
                  >
                    {section.title}
                  </h2>
                </div>
                <p
                  className="text-lg md:text-xl leading-relaxed"
                  style={{ color: FRONTEND_COLORS.GRAY_600 }}
                >
                  {section.text}
                </p>
                <div className="mt-8 flex gap-4">
                  <div
                    className="w-2 h-16 rounded-full"
                    style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PrivateHuman;
