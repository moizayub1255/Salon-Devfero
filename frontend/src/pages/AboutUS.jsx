import React from "react";
import Layout from "../components/Layout";
import { THEME } from "../config/theme";
import ServicesGrid from "./HomeComp/ServicesGrid";

const AboutUs = () => {
  const teamMembers = [
    {
      id: 1,
      name: "Sarah Chen",
      position: "Founder",
      experience: "15+ years",
      specialty: "Hair Coloring & Styling",
      image:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "International award-winning stylist trained in Paris and London. Sarah has revolutionized modern coloring techniques and leads our global creative vision.",
    },
    {
      id: 2,
      name: "Marcus ",
      position: "Master Barber",
      experience: "12+ years",
      specialty: "Beard Grooming & Traditional Shaves",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "Third-generation barber specializing in classic techniques with contemporary flair. Marcus has trained barbers across three continents.",
    },
    {
      id: 3,
      name: "Aisha Patel",
      position: "Senior Stylist",
      experience: "10+ years",
      specialty: "Hair Treatments & Scalp Care",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "Certified trichologist with expertise in holistic hair care. Aisha develops our advanced treatment protocols and leads staff training programs.",
    },
    {
      id: 4,
      name: "James Wilson",
      position: "Skin Care Director",
      experience: "8+ years",
      specialty: "Facial Treatments & Skincare",
      image:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      bio: "Advanced skincare specialist with certifications in dermatological treatments. James ensures our skincare services meet medical-grade standards.",
    },
  ];

  const values = [
    {
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      ),
      title: "Innovation & Excellence",
      description:
        "We continuously evolve our techniques and services, staying at the forefront of global grooming trends while maintaining uncompromising quality standards in every service we deliver.",
    },
    {
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
      title: "Premium Quality",
      description:
        "From our carefully curated professional-grade products to our state-of-the-art equipment, we ensure every element of your experience meets the highest international standards.",
    },
    {
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: "Global Standards",
      description:
        "Our team undergoes continuous international training, ensuring we bring world-class techniques and the latest global trends to every client in every location.",
    },
    {
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      title: "Client-Centric Approach",
      description:
        "Every service is tailored to your unique needs and preferences. We take time to understand your lifestyle and personal style to deliver truly personalized grooming experiences.",
    },
  ];

  const globalStats = [
    {
      number: "40+",
      label: "Salons Worldwide",
      description: "Across 15 countries",
    },
    {
      number: "100K+",
      label: "Satisfied Clients",
      description: "Annual client base",
    },
    {
      number: "15+",
      label: "Years of Excellence",
      description: "Since our founding",
    },
    {
      number: "200+",
      label: "Expert Professionals",
      description: "Internationally trained",
    },
    {
      number: "50+",
      label: "International Awards",
      description: "Industry recognition",
    },
    {
      number: "98%",
      label: "Client Satisfaction",
      description: "Based on reviews",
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

  return (
    <Layout>
      <section
        className="relative text-white py-24"
        style={{
          background: `linear-gradient(135deg, #1f2937, #111827, ${THEME.TEXT_SECONDARY})`,
        }}
      >
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Crafting Excellence
            <br />
            <span style={{ color: THEME.PRIMARY }}>Since 2009</span>
          </h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 leading-relaxed">
            Pioneering the future of men's grooming with international
            expertise, innovative techniques, and uncompromising quality across
            40+ global locations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              className="cursor-pointer text-white px-8 py-4 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
              style={{ backgroundColor: THEME.PRIMARY }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = THEME.PRIMARY_DARK)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = THEME.PRIMARY)
              }
            >
              Discover Our Story
            </button>
            <button className="bg-transparent cursor-pointer border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-gray-800 transition-all duration-300">
              Meet Our Team
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
                  Our Mission
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed">
                  To redefine men's grooming by blending time-honored techniques
                  with cutting-edge innovation, creating personalized
                  experiences that empower every client to look and feel their
                  absolute best.
                </p>
              </div>

              <div
                className="p-8 rounded-2xl"
                style={{ backgroundColor: THEME.BG_LIGHT }}
              >
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  Our Vision
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  To establish the global standard for premium men's grooming,
                  expanding our reach while maintaining the intimate,
                  personalized service that has defined our success from day
                  one.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div
                className="h-64 rounded-2xl bg-cover bg-center shadow-xl"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1595475884562-073c30d45670?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80)",
                }}
              ></div>
              <div
                className="h-64 rounded-2xl bg-cover bg-center shadow-xl mt-12"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80)",
                }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Global Excellence
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Building a worldwide reputation for unparalleled quality and
              service in men's grooming
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            {globalStats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                <div
                  className="text-3xl md:text-4xl font-bold mb-2"
                  style={{ color: THEME.PRIMARY }}
                >
                  {stat.number}
                </div>
                <div className="font-semibold text-gray-800 mb-1">
                  {stat.label}
                </div>
                <div className="text-sm text-gray-600">{stat.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The principles that guide every decision, every service, and every
              interaction
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="flex items-start space-x-6 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, ${THEME.BG_LIGHT}, white)`,
                }}
              >
                <div
                  className="flex-shrink-0 w-16 h-16 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: THEME.PRIMARY }}
                >
                  {value.icon}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Leadership Team
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Meet the visionary professionals driving our global success and
              innovation in men's grooming
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-4 group"
              >
                <div className="relative overflow-hidden">
                  <div
                    className="h-80 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${member.image})` }}
                  ></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {member.name}
                  </h3>
                  <p
                    className="font-semibold mb-3"
                    style={{ color: THEME.PRIMARY }}
                  >
                    {member.position}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        style={{ color: THEME.PRIMARY }}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span>
                        <strong>Experience:</strong> {member.experience}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        style={{ color: THEME.PRIMARY }}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      <span>
                        <strong>Specialty:</strong> {member.specialty}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ServicesGrid />

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Certifications & Standards
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our commitment to excellence is validated by international
              certifications and industry recognition
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {certifications.map((cert, index) => (
              <div
                key={index}
                className="flex items-center p-6 bg-gray-50 rounded-xl hover:transition-all duration-300"
                style={{
                  borderLeftColor: THEME.PRIMARY,
                  borderLeftWidth: "4px",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = THEME.BG_LIGHT)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "#f9fafb")
                }
              >
                <svg
                  className="w-6 h-6 mr-4 flex-shrink-0"
                  style={{ color: THEME.PRIMARY }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-gray-700 font-medium">{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AboutUs;
