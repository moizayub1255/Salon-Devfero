import React, { useState } from "react";
import Layout from "../../components/Layout";
import { FRONTEND_COLORS } from "../../config/frontendColors";
import { Check, Star, Users, Clock, Gift } from "lucide-react";

const Packages = () => {
  const [selectedPackage, setSelectedPackage] = useState(0);

  const packages = [
    {
      id: 1,
      name: "Starter Package",
      price: "€299",
      duration: "Half Day",
      groupSize: "5-10 People",
      description: "Perfect for small celebrations and intimate gatherings",
      features: [
        "3-hour salon access",
        "Basic grooming services",
        "Welcome beverages",
        "Complimentary styling consultation",
        "Photo session included",
        "Basic gift packages",
      ],
      icon: Gift,
      badge: "Entry Level",
      color: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG,
    },
    {
      id: 2,
      name: "Premium Package",
      price: "€599",
      duration: "Full Day",
      groupSize: "10-20 People",
      description: "Our most popular choice for larger celebrations",
      features: [
        "6-hour salon access",
        "Premium grooming services",
        "Welcome cocktails & snacks",
        "Personal styling session",
        "Professional photo shoot",
        "Premium gift packages",
        "Dedicated event coordinator",
        "Customized menu options",
      ],
      icon: Star,
      badge: "Most Popular",
      color: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG,
      highlighted: true,
    },
    {
      id: 3,
      name: "Luxury Package",
      price: "€999",
      duration: "Full Day +",
      groupSize: "20+ People",
      description: "Ultimate experience for the most special occasions",
      features: [
        "Full day salon access (8 hours)",
        "Luxury spa services included",
        "Premium cocktails & gourmet menu",
        "Luxury styling & makeover services",
        "Professional photo & video shoot",
        "Luxury gift packages",
        "Dedicated concierge service",
        "Private event room access",
        "Complimentary transportation",
        "Post-event video compilation",
      ],
      icon: Users,
      badge: "VIP Experience",
      color: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG,
    },
  ];

  const addOns = [
    { name: "Professional Photography", price: "€150", icon: "📸" },
    { name: "Video Highlight Reel", price: "€200", icon: "🎬" },
    { name: "Champagne Toast", price: "€50", icon: "🥂" },
    { name: "Luxury Gift Baskets", price: "€75 each", icon: "🎁" },
    { name: "Extended Hours (+2hrs)", price: "€100", icon: "⏰" },
    { name: "Private Event Room", price: "€250", icon: "🏛️" },
  ];

  const testimonials = [
    {
      text: "The Packages experience was unforgettable! Our team left feeling pampered and rejuvenated.",
      author: "Emma Wilson",
      role: "Event Coordinator",
      rating: 5,
    },
    {
      text: "Best decision for my bachelorette party. Professional staff and amazing atmosphere!",
      author: "Sarah Bennett",
      role: "Happy Bride",
      rating: 5,
    },
    {
      text: "Corporate team building at its finest. Highly recommend for any group event.",
      author: "Michael Chen",
      role: "HR Director",
      rating: 5,
    },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section
        style={{
          padding: "80px 20px",
          background: `linear-gradient(135deg, ${FRONTEND_COLORS.GRAY_50} 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG} 100%)`,
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-100px",
            left: "-100px",
            width: "300px",
            height: "300px",
            backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}20`,
            borderRadius: "50%",
            filter: "blur(80px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-100px",
            right: "-100px",
            width: "300px",
            height: "300px",
            backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}20`,
            borderRadius: "50%",
            filter: "blur(80px)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: "900px",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}15`,
              padding: "12px 24px",
              borderRadius: "50px",
              border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}30`,
              marginBottom: "24px",
            }}
          >
            <span
              style={{
                color: FRONTEND_COLORS.PRIMARY_ACCENT,
                fontWeight: 600,
                fontSize: "14px",
              }}
            >
              ✨ GROUP EXPERIENCES
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(40px, 8vw, 60px)",
              fontWeight: 800,
              color: FRONTEND_COLORS.GRAY_900,
              marginBottom: "16px",
              lineHeight: 1.2,
            }}
          >
            Celebrate Together
            <br />
            <span style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}>
              In Style
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(16px, 3vw, 20px)",
              color: FRONTEND_COLORS.GRAY_600,
              maxWidth: "700px",
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            Curated group packages for celebrations, corporate events, and
            special moments. Tailored experiences for every occasion.
          </p>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        style={{ padding: "80px 20px", backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <h2
              style={{
                fontSize: "clamp(32px, 6vw, 48px)",
                fontWeight: 800,
                color: FRONTEND_COLORS.GRAY_900,
                marginBottom: "16px",
              }}
            >
              Choose Your Perfect Package
            </h2>
            <div
              style={{
                width: "80px",
                height: "4px",
                backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                margin: "0 auto",
                borderRadius: "9999px",
              }}
            />
          </div>

          {/* Package Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "32px",
              marginBottom: "80px",
            }}
          >
            {packages.map((pkg, index) => {
              const IconComponent = pkg.icon;
              return (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedPackage(index)}
                  style={{
                    position: "relative",
                    borderRadius: "24px",
                    overflow: "hidden",
                    border: pkg.highlighted
                      ? `2px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}`
                      : `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                    backgroundColor: FRONTEND_COLORS.WHITE,
                    boxShadow: pkg.highlighted
                      ? `0 20px 50px ${FRONTEND_COLORS.PRIMARY_ACCENT}25`
                      : FRONTEND_COLORS.SHADOW_MD,
                    cursor: "pointer",
                    transition: "all 0.3s",
                    transform: pkg.highlighted ? "scale(1.05)" : "scale(1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-8px)";
                    e.currentTarget.style.boxShadow = `0 30px 60px ${FRONTEND_COLORS.PRIMARY_ACCENT}30`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = pkg.highlighted
                      ? "scale(1.05)"
                      : "scale(1)";
                    e.currentTarget.style.boxShadow = pkg.highlighted
                      ? `0 20px 50px ${FRONTEND_COLORS.PRIMARY_ACCENT}25`
                      : FRONTEND_COLORS.SHADOW_MD;
                  }}
                >
                  {/* Badge */}
                  {pkg.highlighted && (
                    <div
                      style={{
                        position: "absolute",
                        top: "-50px",
                        right: "-50px",
                        width: "150px",
                        height: "150px",
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: FRONTEND_COLORS.WHITE,
                        textAlign: "center",
                        transform: "rotate(45deg)",
                      }}
                    >
                      <span style={{ transform: "rotate(-45deg)" }}>
                        {pkg.badge}
                      </span>
                    </div>
                  )}

                  <div style={{ padding: "40px 32px" }}>
                    {/* Header */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "16px",
                        marginBottom: "24px",
                      }}
                    >
                      <div
                        style={{
                          width: "56px",
                          height: "56px",
                          borderRadius: "16px",
                          backgroundColor: pkg.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <IconComponent
                          size={28}
                          style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3
                          style={{
                            fontSize: "24px",
                            fontWeight: 700,
                            color: FRONTEND_COLORS.GRAY_900,
                            marginBottom: "4px",
                          }}
                        >
                          {pkg.name}
                        </h3>
                        <p
                          style={{
                            fontSize: "14px",
                            color: FRONTEND_COLORS.GRAY_500,
                          }}
                        >
                          {pkg.description}
                        </p>
                      </div>
                    </div>

                    {/* Price */}
                    <div
                      style={{
                        marginBottom: "24px",
                        paddingBottom: "24px",
                        borderBottom: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                      }}
                    >
                      <div
                        style={{
                          fontSize: "36px",
                          fontWeight: 800,
                          color: FRONTEND_COLORS.PRIMARY_ACCENT,
                          marginBottom: "8px",
                        }}
                      >
                        {pkg.price}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "16px",
                          fontSize: "14px",
                          color: FRONTEND_COLORS.GRAY_600,
                        }}
                      >
                        <span>⏱️ {pkg.duration}</span>
                        <span>👥 {pkg.groupSize}</span>
                      </div>
                    </div>

                    {/* Features */}
                    <div style={{ marginBottom: "32px" }}>
                      {pkg.features.map((feature, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            gap: "12px",
                            marginBottom: "12px",
                            fontSize: "14px",
                            color: FRONTEND_COLORS.GRAY_700,
                          }}
                        >
                          <Check
                            size={18}
                            style={{
                              color: FRONTEND_COLORS.PRIMARY_ACCENT,
                              flexShrink: 0,
                              marginTop: "2px",
                            }}
                          />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* CTA Button */}
                    <button
                      style={{
                        width: "100%",
                        padding: "16px 24px",
                        borderRadius: "12px",
                        border: "none",
                        fontSize: "16px",
                        fontWeight: 700,
                        cursor: "pointer",
                        transition: "all 0.3s",
                        backgroundColor: pkg.highlighted
                          ? FRONTEND_COLORS.PRIMARY_ACCENT
                          : FRONTEND_COLORS.GRAY_100,
                        color: pkg.highlighted
                          ? FRONTEND_COLORS.WHITE
                          : FRONTEND_COLORS.GRAY_900,
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                        e.target.style.color = FRONTEND_COLORS.WHITE;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = pkg.highlighted
                          ? FRONTEND_COLORS.PRIMARY_ACCENT
                          : FRONTEND_COLORS.GRAY_100;
                        e.target.style.color = pkg.highlighted
                          ? FRONTEND_COLORS.WHITE
                          : FRONTEND_COLORS.GRAY_900;
                      }}
                    >
                      Get Started
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Add-ons Section */}
      <section
        style={{
          padding: "80px 20px",
          backgroundColor: FRONTEND_COLORS.GRAY_50,
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <h2
              style={{
                fontSize: "clamp(32px, 6vw, 48px)",
                fontWeight: 800,
                color: FRONTEND_COLORS.GRAY_900,
                marginBottom: "16px",
              }}
            >
              Customize Your Experience
            </h2>
            <p
              style={{
                fontSize: "18px",
                color: FRONTEND_COLORS.GRAY_600,
                maxWidth: "600px",
                margin: "0 auto",
              }}
            >
              Add special touches to make your event even more memorable
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "24px",
            }}
          >
            {addOns.map((addon, idx) => (
              <div
                key={idx}
                style={{
                  padding: "28px 24px",
                  borderRadius: "16px",
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = FRONTEND_COLORS.SHADOW_LG;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = FRONTEND_COLORS.SHADOW_SM;
                }}
              >
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>
                  {addon.icon}
                </div>
                <h4
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    color: FRONTEND_COLORS.GRAY_900,
                    marginBottom: "8px",
                  }}
                >
                  {addon.name}
                </h4>
                <p
                  style={{
                    fontSize: "18px",
                    fontWeight: 600,
                    color: FRONTEND_COLORS.PRIMARY_ACCENT,
                  }}
                >
                  {addon.price}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        style={{ padding: "80px 20px", backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <h2
              style={{
                fontSize: "clamp(32px, 6vw, 48px)",
                fontWeight: 800,
                color: FRONTEND_COLORS.GRAY_900,
                marginBottom: "16px",
              }}
            >
              What Clients Say
            </h2>
            <div
              style={{
                width: "80px",
                height: "4px",
                backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                margin: "0 auto",
                borderRadius: "9999px",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "32px",
            }}
          >
            {testimonials.map((testimonial, idx) => (
              <div
                key={idx}
                style={{
                  padding: "32px 28px",
                  borderRadius: "16px",
                  backgroundColor: FRONTEND_COLORS.GRAY_50,
                  border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{ display: "flex", gap: "4px", marginBottom: "16px" }}
                >
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      style={{
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                        fill: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    />
                  ))}
                </div>

                <p
                  style={{
                    fontSize: "16px",
                    color: FRONTEND_COLORS.GRAY_700,
                    lineHeight: 1.6,
                    marginBottom: "20px",
                    flex: 1,
                  }}
                >
                  "{testimonial.text}"
                </p>

                <div
                  style={{
                    borderTop: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                    paddingTop: "16px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: FRONTEND_COLORS.GRAY_900,
                    }}
                  >
                    {testimonial.author}
                  </p>
                  <p
                    style={{
                      fontSize: "12px",
                      color: FRONTEND_COLORS.GRAY_500,
                    }}
                  >
                    {testimonial.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        style={{
          padding: "80px 20px",
          background: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK} 100%)`,
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-100px",
            right: "-100px",
            width: "300px",
            height: "300px",
            backgroundColor: `${FRONTEND_COLORS.WHITE}15`,
            borderRadius: "50%",
            filter: "blur(80px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-100px",
            left: "-100px",
            width: "300px",
            height: "300px",
            backgroundColor: `${FRONTEND_COLORS.WHITE}15`,
            borderRadius: "50%",
            filter: "blur(80px)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: "800px",
            margin: "0 auto",
          }}
        >
          <h2
            style={{
              fontSize: "clamp(32px, 6vw, 48px)",
              fontWeight: 800,
              color: FRONTEND_COLORS.WHITE,
              marginBottom: "24px",
            }}
          >
            Ready to Celebrate?
          </h2>
          <p
            style={{
              fontSize: "18px",
              color: `${FRONTEND_COLORS.WHITE}dd`,
              marginBottom: "40px",
              lineHeight: 1.6,
            }}
          >
            Contact our team today to customize your perfect group experience.
          </p>

          <div
            style={{
              display: "flex",
              gap: "16px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              style={{
                padding: "16px 40px",
                borderRadius: "12px",
                border: "none",
                fontSize: "16px",
                fontWeight: 700,
                cursor: "pointer",
                backgroundColor: FRONTEND_COLORS.WHITE,
                color: FRONTEND_COLORS.PRIMARY_ACCENT,
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = `0 10px 30px ${FRONTEND_COLORS.BLACK}20`;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "none";
              }}
            >
              Request a Quote
            </button>

            <button
              style={{
                padding: "16px 40px",
                borderRadius: "12px",
                border: `2px solid ${FRONTEND_COLORS.WHITE}`,
                fontSize: "16px",
                fontWeight: 700,
                cursor: "pointer",
                backgroundColor: "transparent",
                color: FRONTEND_COLORS.WHITE,
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = `${FRONTEND_COLORS.WHITE}15`;
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
              }}
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        style={{ padding: "80px 20px", backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <h2
              style={{
                fontSize: "clamp(32px, 6vw, 48px)",
                fontWeight: 800,
                color: FRONTEND_COLORS.GRAY_900,
                marginBottom: "16px",
              }}
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {[
              {
                q: "Can we customize the packages?",
                a: "Absolutely! All packages can be tailored to your specific needs and group size.",
              },
              {
                q: "What's included in the services?",
                a: "Services vary by package but typically include grooming, styling, and beauty treatments.",
              },
              {
                q: "Do you offer transportation?",
                a: "Yes, transportation is included in our Luxury Package.",
              },
              {
                q: "How far in advance should we book?",
                a: "We recommend booking at least 4-6 weeks in advance for the best availability.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: "24px",
                  borderRadius: "12px",
                  backgroundColor: FRONTEND_COLORS.GRAY_50,
                  border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                }}
              >
                <h4
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    color: FRONTEND_COLORS.GRAY_900,
                    marginBottom: "8px",
                  }}
                >
                  {item.q}
                </h4>
                <p
                  style={{
                    fontSize: "14px",
                    color: FRONTEND_COLORS.GRAY_600,
                    lineHeight: 1.6,
                  }}
                >
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Packages;
