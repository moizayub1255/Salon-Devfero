import React from "react";
import Layout from "../components/Layout";
import { FRONTEND_COLORS } from "../config/frontendColors";

const AboutGallery = () => {
  const gallery = [
    {
      src: "/experts.jpg",
      title: "Expert Styling",
      description: "Professional techniques and refined results.",
    },
    {
      src: "/grid1.webp",
      title: "Premium Spaces",
      description: "Luxury interiors designed for comfort.",
    },
    {
      src: "/grid2.webp",
      title: "Modern Appointments",
      description: "Smooth booking experience from start to finish.",
    },
    {
      src: "/grid3.jpeg",
      title: "Care & Detail",
      description: "Every step is handled with precision.",
    },
    {
      src: "/appointment.jpg",
      title: "On-Time Service",
      description: "Reliable schedules with attentive staff.",
    },
    {
      src: "/experts.jpeg",
      title: "Skilled Teams",
      description: "Experienced professionals focused on quality.",
    },
  ];

  return (
    <Layout>
      <section className="relative overflow-hidden pt-28 pb-16">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${FRONTEND_COLORS.FOOTER_BG}, #111827)`,
          }}
        />

        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl"
            style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}55` }}
          />
          <div
            className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl"
            style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}55` }}
          />
        </div>

        <div className="relative container mx-auto px-4 z-10">
          <div className="max-w-3xl">
            <div
              className="inline-flex items-center px-5 py-2 rounded-full mb-6"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1f`,
                border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}40`,
              }}
            >
              <span
                className="text-sm font-semibold tracking-[0.2em] uppercase"
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              >
                Gallery
              </span>
            </div>

            <h1
              className="text-5xl md:text-7xl font-bold leading-tight"
              style={{ color: FRONTEND_COLORS.WHITE }}
            >
              Our Work, Our Style
            </h1>

            <p className="mt-6 text-lg md:text-xl text-white/80 leading-relaxed">
              Explore moments from our salons: expert styling, premium spaces,
              and every detail that makes the experience exceptional.
            </p>
          </div>
        </div>
      </section>

      <section
        className="py-14"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {gallery.map((item, idx) => (
              <div
                key={idx}
                className="group rounded-3xl overflow-hidden border"
                style={{
                  borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}`,
                  boxShadow: FRONTEND_COLORS.SHADOW_SM,
                }}
              >
                <div className="relative">
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-72 sm:h-80 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(180deg, transparent 20%, ${FRONTEND_COLORS.BLACK}cc 100%)`,
                    }}
                  />
                </div>

                <div className="p-6">
                  <h3
                    className="text-2xl font-bold"
                    style={{ color: FRONTEND_COLORS.BLACK }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-2 text-gray-700 leading-relaxed">
                    {item.description}
                  </p>

                  <div
                    className="mt-5 h-[2px] rounded-full"
                    style={{
                      backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}70`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-16"
        style={{ backgroundColor: FRONTEND_COLORS.GRAY_100 }}
      >
        <div className="container mx-auto px-4">
          <div
            className="rounded-3xl overflow-hidden border"
            style={{ borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}80` }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div
                className="p-10 md:p-12"
                style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
              >
                <h2
                  className="text-4xl font-bold"
                  style={{ color: FRONTEND_COLORS.BLACK }}
                >
                  Ready to Experience Premium Grooming?
                </h2>
                <p className="mt-4 text-gray-700 text-lg leading-relaxed">
                  Book an appointment and enjoy a refined experience built
                  around quality, comfort, and expert care.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                  <a
                    href="/booking"
                    className="inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold transition-all duration-300"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      color: FRONTEND_COLORS.WHITE,
                    }}
                  >
                    Book Now
                  </a>
                  <a
                    href="/services"
                    className="inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold transition-all duration-300"
                    style={{
                      backgroundColor: FRONTEND_COLORS.WHITE,
                      color: FRONTEND_COLORS.BLACK,
                      border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}80`,
                    }}
                  >
                    Explore Services
                  </a>
                </div>
              </div>

              <div className="relative min-h-[280px]">
                <div className="absolute inset-0">
                  <img
                    src="/hero2.jpg"
                    alt="Salon highlight"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(90deg, transparent 0%, ${FRONTEND_COLORS.GRAY_900}99 100%)`,
                  }}
                />
                <div className="relative p-10 md:p-12 flex flex-col justify-end h-full">
                  <div
                    className="inline-flex items-center px-4 py-2 rounded-full mb-4"
                    style={{
                      backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1f`,
                      border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}40`,
                    }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    >
                      Premium Experience
                    </span>
                  </div>
                  <p className="text-white/85 text-lg leading-relaxed">
                    Every appointment is designed to feel effortless,
                    personalized, and consistently high quality.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AboutGallery;
