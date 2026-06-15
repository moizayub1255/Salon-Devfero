import React, { useState } from "react";
import Layout from "../components/Layout";
import { FRONTEND_COLORS } from "../config/frontendColors";
import ServicesGrid from "./HomeComp/ServicesGrid";

const AboutUs = () => {
  const [activeTeamMember, setActiveTeamMember] = useState(null);

  const whyChooseUs = [
    {
      title: "Expert Team",
      description:
        "Internationally trained professionals with 10+ years average experience",
    },
    {
      title: "Premium Quality",
      description: "Only the finest professional-grade products and equipment",
    },
    {
      title: "Personalized Service",
      description: "Tailored experience for each client's unique needs",
    },
    {
      title: "Easy Booking",
      description: "Convenient online scheduling and real-time availability",
    },
    {
      title: "Value for Money",
      description: "Transparent pricing with exclusive loyalty rewards",
    },
    {
      title: "Consistency",
      description: "Same premium experience across all 40+ global locations",
    },
  ];

  const values = [
    {
      title: "Innovation & Excellence",
      description:
        "We continuously evolve our techniques, staying at the forefront of global grooming trends while maintaining uncompromising quality standards.",
    },
    {
      title: "Premium Quality",
      description:
        "Professional-grade products and state-of-the-art equipment ensure every element of your experience meets the highest international standards.",
    },
    {
      title: "Global Standards",
      description:
        "International training keeps our team current with world-class techniques and the latest global trends in men's grooming.",
    },
    {
      title: "Client-Centric",
      description:
        "Every service is tailored to your unique needs. We take time to understand your lifestyle and personal style.",
    },
    {
      title: "Trust & Privacy",
      description:
        "Your confidentiality and comfort are paramount. We maintain the highest standards of discretion and professionalism.",
    },
  ];

  const timeline = [
    {
      year: "2009",
      title: "The Beginning",
      description: "Founded with a vision to redefine men's grooming standards",
    },
    {
      year: "2012",
      title: "First Expansion",
      description: "Opened 5 new locations across major cities",
    },
    {
      year: "2015",
      title: "International Recognition",
      description: "Won Global Excellence Award in Men's Grooming",
    },
    {
      year: "2018",
      title: "Tech Integration",
      description: "Launched digital booking and loyalty program",
    },
    {
      year: "2021",
      title: "Sustainability",
      description: "Achieved carbon-neutral operations",
    },
    {
      year: "2024",
      title: "Global Leader",
      description: "40+ salons in 15 countries, 100K+ satisfied clients",
    },
  ];

  const globalStats = [
    {
      number: "40+",
      label: "Salons",
      description: "Across 15 countries",
    },
    {
      number: "100K+",
      label: "Happy Clients",
      description: "Annually",
    },
    {
      number: "15+",
      label: "Years",
      description: "Of excellence",
    },
    {
      number: "200+",
      label: "Professionals",
      description: "Internationally trained",
    },
    {
      number: "98%",
      label: "Satisfaction",
      description: "Client rating",
    },
    {
      number: "50+",
      label: "Awards",
      description: "Industry recognition",
    },
  ];

  const teamMembers = [
    {
      id: 1,
      name: "Sarah Chen",
      position: "Founder & Creative Director",
      experience: "15+ years",
      specialty: "Hair Coloring & Styling",
      image:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "International award-winning stylist trained in Paris and London. Sarah has revolutionized modern coloring techniques and leads our global creative vision.",
      social: {
        instagram: "#",
        linkedin: "#",
      },
    },
    {
      id: 2,
      name: "Marcus Wilson",
      position: "Master Barber & Operations Lead",
      experience: "12+ years",
      specialty: "Beard Grooming & Traditional Shaves",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "Third-generation barber specializing in classic techniques with contemporary flair. Marcus has trained barbers across three continents.",
      social: {
        instagram: "#",
        linkedin: "#",
      },
    },
    {
      id: 3,
      name: "Aisha Patel",
      position: "Senior Stylist & Wellness Director",
      experience: "10+ years",
      specialty: "Hair Treatments & Scalp Care",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "Certified trichologist with expertise in holistic hair care. Aisha develops our advanced treatment protocols and leads staff training programs.",
      social: {
        instagram: "#",
        linkedin: "#",
      },
    },
    {
      id: 4,
      name: "James Wilson",
      position: "Skincare Director & Medical Lead",
      experience: "8+ years",
      specialty: "Facial Treatments & Skincare",
      image:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "Advanced skincare specialist with certifications in dermatological treatments. James ensures our skincare services meet medical-grade standards.",
      social: {
        instagram: "#",
        linkedin: "#",
      },
    },
  ];

  const testimonials = [
    {
      name: "Ahmed Hassan",
      role: "Business Executive",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
      quote:
        "The level of professionalism and attention to detail is unmatched. I've been a loyal client for 5 years.",
      rating: 5,
    },
    {
      name: "Karim Abbas",
      role: "Tech Entrepreneur",
      image:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
      quote:
        "Every visit feels like a personal experience. They remember my preferences and go the extra mile.",
      rating: 5,
    },
    {
      name: "David Smith",
      role: "Corporate Manager",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
      quote:
        "Worth every penny. The quality of service and products used sets them apart from competitors.",
      rating: 5,
    },
  ];

  const certifications = [
    "International Hairdressing Federation Certified",
    "ISO 9001 Quality Management Certified",
    "Sustainable Salon Certified",
    "Advanced Dermatology Partnership",
    "Global Barbering Excellence Award",
    "Premium Product Certification",
  ];

  const ACCENT = FRONTEND_COLORS.PRIMARY_ACCENT;
  const ACCENT_DARK = FRONTEND_COLORS.PRIMARY_ACCENT_DARK;

  return (
    <Layout>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-28 pb-20">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${FRONTEND_COLORS.GRAY_50}, ${FRONTEND_COLORS.GRAY_50}, ${FRONTEND_COLORS.GRAY_50})`,
          }}
        />

        <div className="absolute inset-0 opacity-70">
          <div
            className="absolute top-10 left-[-80px] w-80 h-80 rounded-full blur-3xl"
            style={{ backgroundColor: ACCENT }}
          />
          <div
            className="absolute -bottom-10 right-[-80px] w-80 h-80 rounded-full blur-3xl"
            style={{ backgroundColor: ACCENT }}
          />
          <div
            className="absolute top-40 right-20 w-64 h-64 rounded-full blur-3xl"
            style={{
              backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}59`,
            }}
          />
        </div>

        <div className="relative container mx-auto px-4 z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="text-center lg:text-left">
              <div
                className="inline-flex items-center gap-3 mb-6 px-6 py-2 rounded-full"
                style={{
                  backgroundColor: `${ACCENT}20`,
                  border: `1px solid ${ACCENT}`,
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: ACCENT }}
                />
                <span
                  className="font-semibold text-sm"
                  style={{ color: ACCENT }}
                >
                  Award-Winning Excellence
                </span>
              </div>

              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                Redefining Men's
                <br />
                <span style={{ color: ACCENT }}>Grooming Worldwide</span>
              </h1>

              <p className="text-lg md:text-xl max-w-2xl mt-6 leading-relaxed text-black/80">
                Since 2009, we've been crafting excellence through international
                expertise, cutting-edge innovation, and an unwavering commitment
                to quality across 40+ global locations.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mt-10">
                <button
                  className="text-black px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-[1.03] shadow-lg hover:shadow-xl"
                  style={{ backgroundColor: ACCENT }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = ACCENT_DARK;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = ACCENT;
                  }}
                >
                  Book Your Experience
                </button>

                <button className="bg-white/10 text-black border-2 border-white/20 px-8 py-4 rounded-xl font-semibold hover:bg-white/15 transition-all duration-300">
                  Explore Services
                </button>
              </div>
            </div>

            <div className="relative">
              <div
                className="absolute -inset-4 bg-gradient-to-tr from-[rgba(197,157,95,0.35)] via-transparent to-transparent rounded-[2rem] blur-2xl"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}59 0%, transparent 50%, transparent 100%)`,
                }}
              />
              <div className="relative rounded-[2rem] overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
                <div
                  className="h-80 sm:h-96 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url(https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80)",
                  }}
                />
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-black/80 text-sm font-semibold tracking-[0.2em] uppercase">
                        Crafted Experience
                      </p>
                      <h3 className="text-2xl font-bold text-black mt-2">
                        Premium care, refined.
                      </h3>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
                      <span
                        className="text-white text-2xl"
                        style={{ color: ACCENT }}
                      >
                        ✦
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4">
                    {[
                      { k: "200+", t: "Professionals" },
                      { k: "40+", t: "Salons Worldwide" },
                      { k: "98%", t: "Satisfaction" },
                      { k: "24/7", t: "Convenient Booking" },
                    ].map((it) => (
                      <div
                        key={it.t}
                        className="rounded-2xl bg-black/20 border border-white/10 p-4"
                      >
                        <div
                          className="font-bold text-black text-xl"
                          style={{ color: ACCENT }}
                        >
                          {it.k}
                        </div>
                        <div className="text-white/70 text-sm mt-1">{it.t}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section
        className="py-16 text-white"
        style={{
          background: `linear-gradient(135deg, ${FRONTEND_COLORS.BLACK}, ${FRONTEND_COLORS.GRAY_900})`,
        }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {globalStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div
                  className="text-4xl md:text-5xl font-bold mb-2"
                  style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                >
                  {stat.number}
                </div>
                <div className="font-semibold text-lg mb-1">{stat.label}</div>
                <div className="text-sm text-gray-400">{stat.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section
        className="py-24"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <div
                  className="inline-block mb-4 px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20`,
                  }}
                >
                  <span
                    style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                    className="font-semibold text-sm"
                  >
                    OUR MISSION
                  </span>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                  Crafting Confidence
                </h2>
                <p className="text-lg text-gray-700 leading-relaxed">
                  To redefine men's grooming by blending time-honored techniques
                  with cutting-edge innovation, creating personalized
                  experiences that empower every client to look and feel their
                  absolute best. We believe grooming is not just about
                  appearance—it's about confidence, self-care, and personal
                  excellence.
                </p>
              </div>

              <div
                className="p-8 rounded-2xl border-l-4"
                style={{
                  backgroundColor: FRONTEND_COLORS.GRAY_100,
                  borderLeftColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                }}
              >
                <div
                  className="inline-block mb-4 px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20`,
                  }}
                >
                  <span
                    style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                    className="font-semibold text-sm"
                  >
                    OUR VISION
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Global Standard for Premium Grooming
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  To establish the definitive global standard for premium men's
                  grooming, expanding our reach while maintaining the intimate,
                  personalized service that has defined our success since day
                  one.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div
                className="h-72 rounded-2xl bg-cover bg-center shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1595475884562-073c30d45670?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80)",
                }}
              ></div>
              <div
                className="h-72 rounded-2xl bg-cover bg-center shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 mt-12"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80)",
                }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section
        className="py-24"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div
              className="inline-block mb-4 px-4 py-2 rounded-full"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20`,
              }}
            >
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                className="font-semibold text-sm"
              >
                WHY CHOOSE US
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Sets Us Apart
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto">
              Experience the difference that uncompromising standards make
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {whyChooseUs.map((item, index) => (
              <div
                key={index}
                className="p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
                style={{
                  backgroundColor: FRONTEND_COLORS.GRAY_100,
                  border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40`,
                }}
              >
                <div
                  className="inline-block px-3 py-1 rounded-full mb-4"
                  style={{
                    backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                    color: FRONTEND_COLORS.WHITE,
                  }}
                >
                  <span className="text-lg font-bold">{index + 1}</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORE VALUES */}
      <section
        className="py-24"
        style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div
              className="inline-block mb-4 px-4 py-2 rounded-full"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20`,
              }}
            >
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                className="font-semibold text-sm"
              >
                OUR VALUES
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Core Principles
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto">
              The principles that guide every decision, every service, and every
              interaction
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {values.map((value, index) => (
              <div
                key={index}
                className="flex items-start space-x-6 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group"
                style={{
                  background: `linear-gradient(135deg, ${FRONTEND_COLORS.WHITE}, ${FRONTEND_COLORS.GRAY_100})`,
                  border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div
                  className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-lg"
                  style={{
                    backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                  }}
                >
                  {index + 1}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section
        className="py-24"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div
              className="inline-block mb-4 px-4 py-2 rounded-full"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20`,
              }}
            >
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                className="font-semibold text-sm"
              >
                OUR JOURNEY
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Story Through Time
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            {timeline.map((item, index) => (
              <div key={index} className="mb-12 flex gap-8">
                <div className="flex flex-col items-center">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold text-black shadow-lg"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                    }}
                  >
                    {index + 1}
                  </div>
                  {index < timeline.length - 1 && (
                    <div
                      className="w-1 h-20 mt-4"
                      style={{
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                      }}
                    ></div>
                  )}
                </div>
                <div className="pt-2">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                  >
                    {item.year}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-700 text-lg">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERSHIP TEAM */}
      {/* <section className="py-24" style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div
              className="inline-block mb-4 px-4 py-2 rounded-full"
              style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20` }}
            >
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                className="font-semibold text-sm"
              >
                OUR TEAM
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Meet Our Leaders
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto">
              Visionary professionals driving our global success and innovation
              in premium men's grooming
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                className="group"
                onMouseEnter={() => setActiveTeamMember(member.id)}
                onMouseLeave={() => setActiveTeamMember(null)}
              >
                <div
                  className="rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-4"
                  style={{
                    backgroundColor: FRONTEND_COLORS.WHITE,
                    border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40`,
                  }}
                >
                  <div className="relative overflow-hidden">
                    <div
                      className="h-80 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{ backgroundImage: `url(${member.image})` }}
                    ></div>
                    <div
                      className="absolute inset-0 bg-gradient-to-t opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background: `linear-gradient(to top, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}, transparent)`,
                      }}
                    ></div>

                    {activeTeamMember === member.id && (
                      <div className="absolute inset-0 flex items-end justify-center pb-4">
                        <div className="flex gap-3">
                          <a
                            href={member.social.instagram}
                            className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all font-bold"
                          >
                            I
                          </a>
                          <a
                            href={member.social.linkedin}
                            className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all font-bold"
                          >
                            L
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {member.name}
                    </h3>
                    <p
                      className="font-semibold mb-4"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                    >
                      {member.position}
                    </p>

                    <div
                      className="space-y-3 mb-4 pb-4"
                      style={{ borderBottom: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40` }}
                    >
                      <div className="flex items-start gap-2 text-sm text-gray-700">
                        <span
                          className="mt-0.5 font-bold"
                          style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                        >
                          •
                        </span>
                        <span>
                          <strong>Experience:</strong> {member.experience}
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-gray-700">
                        <span
                          className="mt-0.5 font-bold"
                          style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                        >
                          •
                        </span>
                        <span>
                          <strong>Specialty:</strong> {member.specialty}
                        </span>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* TESTIMONIALS */}
      <section className="" style={{ backgroundColor: FRONTEND_COLORS.WHITE }}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div
              className="inline-block mb-4 px-4 py-2 rounded-full"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40`,
                border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}`,
              }}
            >
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                className="font-semibold text-sm"
              >
                CLIENT STORIES
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Our Clients Say
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto">
              Real experiences from satisfied clients across our global
              locations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="p-8 rounded-2xl hover:shadow-xl transition-all duration-300"
                style={{
                  backgroundColor: FRONTEND_COLORS.GRAY_100,
                  border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40`,
                }}
              >
                <div className="flex items-center mb-6">
                  <div
                    className="w-14 h-14 rounded-full bg-cover bg-center mr-4 border-2"
                    style={{
                      backgroundImage: `url(${testimonial.image})`,
                      borderColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                    }}
                  ></div>
                  <div>
                    <div className="font-bold text-gray-900">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span
                      key={i}
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-gray-700 italic">"{testimonial.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ServicesGrid />

      {/* CERTIFICATIONS */}
      <section
        className="py-24"
        style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div
              className="inline-block mb-4 px-4 py-2 rounded-full"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}20`,
              }}
            >
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                className="font-semibold text-sm"
              >
                CERTIFICATIONS
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Industry Recognition
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto">
              Our commitment to excellence is validated by international
              certifications and prestigious industry recognition
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {certifications.map((cert, index) => (
              <div
                key={index}
                className="flex items-center p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
                style={{
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  borderTopColor: FRONTEND_COLORS.PRIMARY_ACCENT_DARK,
                  borderTopWidth: "3px",
                  border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}40`,
                }}
              >
                <span
                  className="text-2xl mr-4 flex-shrink-0 font-bold"
                  style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_DARK }}
                >
                  ✓
                </span>
                <span className="text-gray-800 font-semibold">{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section
        className="relative py-24 text-white overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}, ${FRONTEND_COLORS.PRIMARY_ACCENT})`,
        }}
      >
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute top-10 right-20 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl"
            style={{ backgroundColor: FRONTEND_COLORS.BLACK }}
          ></div>
        </div>

        <div className="relative container mx-auto px-4 text-center z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Experience Premium Grooming?
          </h2>
          <p className="text-xl mb-10 max-w-2xl mx-auto opacity-90">
            Join thousands of satisfied clients worldwide who have discovered
            the difference that true excellence makes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-black text-white cursor-pointer px-8 py-4 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl">
              Book Your Session
            </button>
            <button className="border-2 border-black text-black cursor-pointer px-8 py-4 rounded-lg font-semibold hover:bg-black hover:text-white transition-all duration-300">
              Visit Our Salon
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AboutUs;
