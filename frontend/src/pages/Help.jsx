import React, { useState } from "react";
import Layout from "../components/Layout";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Help = () => {
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [activeTab, setActiveTab] = useState("faq");

  const faqCategories = [
    {
      id: "booking",
      title: "Booking & Appointments",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      questions: [
        {
          id: 1,
          question: "How do I book an appointment online?",
          answer:
            "Visit our website or mobile app, select your preferred salon location, choose your services, pick an available time slot, and complete your booking with payment details. You'll receive instant confirmation via email and SMS.",
        },
        {
          id: 2,
          question: "What's your cancellation policy?",
          answer:
            "You can cancel or reschedule appointments up to 12 hours in advance without any charges. Cancellations within 12 hours may incur a 50% fee. No-shows will be charged the full service amount.",
        },
        {
          id: 3,
          question: "Do you accept walk-in appointments?",
          answer:
            "Yes, we welcome walk-in clients based on stylist availability. However, we highly recommend booking in advance to secure your preferred time and avoid waiting.",
        },
        {
          id: 4,
          question: "Can I book multiple services in one appointment?",
          answer:
            "Absolutely! Our online booking system allows you to select multiple services. The system will automatically calculate the total time required and show available slots that can accommodate all your chosen services.",
        },
        {
          id: 5,
          question: "How far in advance can I book appointments?",
          answer:
            "You can book appointments up to 90 days in advance. For special events or group bookings, please contact our customer service team for extended booking options.",
        },
        {
          id: 6,
          question: "Do you offer waiting list for fully booked slots?",
          answer:
            "Yes, you can join our waiting list for fully booked time slots. If a cancellation occurs, we'll notify you immediately via SMS and email to confirm your appointment.",
        },
      ],
    },
    {
      id: "services",
      title: "Services & Pricing",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      questions: [
        {
          id: 7,
          question: "What's included in your service packages?",
          answer:
            "All our service packages include professional consultation, the main service, complementary treatments (hot towel, scalp massage), premium products, and style finishing. Detailed inclusions are specified with each package.",
        },
        {
          id: 8,
          question: "Do you offer student or senior discounts?",
          answer:
            "We offer 15% discount for students and seniors with valid ID from Monday to Thursday. Corporate discounts are also available for companies with 10+ employees.",
        },
        {
          id: 9,
          question: "Are your products available for purchase?",
          answer:
            "Yes, all professional-grade products used in our salons are available for retail purchase. Our stylists can provide personalized product recommendations based on your hair and skin type.",
        },
        {
          id: 10,
          question: "Do you use organic or cruelty-free products?",
          answer:
            "We offer a range of organic, vegan, and cruelty-free products. Please inform your stylist about your preferences, and they'll recommend suitable options from our premium product lines.",
        },
        {
          id: 11,
          question: "What payment methods do you accept?",
          answer:
            "We accept all major credit/debit cards, mobile payments (Apple Pay, Google Pay), PayPal, and cash. Corporate accounts and gift cards are also accepted.",
        },
        {
          id: 12,
          question: "Are your prices inclusive of taxes?",
          answer:
            "Yes, all displayed prices include applicable taxes. There are no hidden charges - the price you see is what you pay.",
        },
      ],
    },
    {
      id: "salons",
      title: "Salon Locations & Facilities",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
      questions: [
        {
          id: 13,
          question: "How do I find the nearest salon?",
          answer:
            "Use our interactive salon locator on the website or mobile app. You can search by postcode, city, or use your current location. Filter results by services, ratings, or availability.",
        },
        {
          id: 14,
          question: "Do all locations offer the same services?",
          answer:
            "Core services are available at all locations, while specialized treatments and premium packages may vary. Flagship locations offer extended services - check individual salon pages for details.",
        },
        {
          id: 15,
          question: "Is parking available at your salons?",
          answer:
            "Most locations offer complimentary valet parking or validated parking. City-center locations have nearby parking facilities with special rates for our clients.",
        },
        {
          id: 16,
          question: "Are your salons wheelchair accessible?",
          answer:
            "Yes, all our salons are fully wheelchair accessible with ramps, wide doorways, and accessible washrooms. Please notify us in advance for any special requirements.",
        },
        {
          id: 17,
          question: "Do you have WiFi available for clients?",
          answer:
            "Complimentary high-speed WiFi is available at all locations. Ask our reception staff for the password when you arrive.",
        },
        {
          id: 18,
          question: "Can I host private events at your salons?",
          answer:
            "Yes, we offer private salon hire for special events, corporate gatherings, and celebrations. Contact our events team for customized packages and availability.",
        },
      ],
    },
    {
      id: "technical",
      title: "Technical Support",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
          />
        </svg>
      ),
      questions: [
        {
          id: 19,
          question: "The website isn't loading properly - what should I do?",
          answer:
            "Clear your browser cache and cookies, try using a different browser, or restart your device. If issues persist, contact our technical support team with details of the error message.",
        },
        {
          id: 20,
          question: "I didn't receive my booking confirmation - what now?",
          answer:
            "Check your spam folder first. If you still can't find it, log into your account to view booking history or contact customer service with your booking reference number.",
        },
        {
          id: 21,
          question: "How do I reset my password?",
          answer:
            "Click 'Forgot Password' on the login page, enter your registered email, and follow the instructions sent to your inbox. Reset links expire after 24 hours for security.",
        },
        {
          id: 22,
          question: "The mobile app keeps crashing - how to fix?",
          answer:
            "Update to the latest version from App Store or Google Play. If problems continue, uninstall and reinstall the app, ensuring you have sufficient storage space.",
        },
      ],
    },
  ];

  const contactMethods = [
    {
      title: "Phone Support",
      description: "Speak directly with our customer service team",
      details: "1-800-SALON-HELP (1-800-725-6643)",
      availability: "Mon-Sun: 8:00 AM - 10:00 PM GMT",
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
            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
          />
        </svg>
      ),
    },
    {
      title: "Email Support",
      description: "Send us your queries and we'll respond within 24 hours",
      details: "support@premiumsalon.com",
      availability: "24/7 - Response within 24 hours",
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
            d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      title: "Live Chat",
      description: "Instant help through our online chat system",
      details: "Available on website and mobile app",
      availability: "Mon-Fri: 9:00 AM - 8:00 PM GMT",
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
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      ),
    },
  ];

  const manchesterSalons = [
    {
      name: "Manchester City Centre",
      address: "12 King Street, Manchester M2 6AW",
      phone: "+44 161 123 4567",
      hours: "Mon-Sat: 9AM-8PM, Sun: 10AM-6PM",
      services: ["All Services", "Premium Packages", "Private Events"],
      features: ["Valet Parking", "Refreshment Bar", "Business Lounge"],
    },
    {
      name: "Manchester Spinningfields",
      address: "45 The Avenue, Spinningfields, Manchester M3 3BF",
      phone: "+44 161 234 5678",
      hours: "Mon-Fri: 8AM-9PM, Sat-Sun: 9AM-7PM",
      services: ["Executive Services", "Corporate Packages", "Skin Treatments"],
      features: [
        "Underground Parking",
        "Private Suites",
        "Conference Facility",
      ],
    },
    {
      name: "Manchester Northern Quarter",
      address: "78 Thomas Street, Northern Quarter, Manchester M4 1EY",
      phone: "+44 161 345 6789",
      hours: "Mon-Sun: 10AM-8PM",
      services: ["Creative Styling", "Beard Art", "Traditional Barbering"],
      features: ["Art Gallery", "Coffee Shop", "Music Lounge"],
    },
  ];

  const toggleFAQ = (id) => {
    setActiveFAQ(activeFAQ === id ? null : id);
  };

  return (
    <Layout>
      <section
        style={{
          position: "relative",
          background: `linear-gradient(to bottom right, ${FRONTEND_COLORS.GRAY_900}, ${FRONTEND_COLORS.GRAY_800}, ${FRONTEND_COLORS.GRAY_700})`,
          color: FRONTEND_COLORS.WHITE,
          padding: "80px 20px 80px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: FRONTEND_COLORS.BLACK,
            opacity: 0.4,
          }}
        ></div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: "900px",
            margin: "0 auto",
          }}
        >
          <h1
            style={{
              fontSize: "clamp(32px, 6vw, 56px)",
              fontWeight: "bold",
              marginBottom: 24,
            }}
          >
            How Can We Help?
          </h1>
          <p
            style={{
              fontSize: "clamp(18px, 4vw, 24px)",
              maxWidth: "800px",
              margin: "0 auto 32px",
              lineHeight: 1.6,
            }}
          >
            Comprehensive support for all your grooming needs across 40+ global
            locations
          </p>
        </div>
      </section>

      <section
        style={{ padding: "64px 20px", backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 16,
              marginBottom: 48,
            }}
          >
            <button
              onClick={() => setActiveTab("faq")}
              style={{
                padding: "16px 32px",
                borderRadius: 8,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                transition: "all 0.3s",
                backgroundColor:
                  activeTab === "faq"
                    ? FRONTEND_COLORS.PRIMARY_ACCENT
                    : FRONTEND_COLORS.GRAY_100,
                color:
                  activeTab === "faq"
                    ? FRONTEND_COLORS.WHITE
                    : FRONTEND_COLORS.GRAY_700,
                boxShadow:
                  activeTab === "faq"
                    ? `0 4px 12px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`
                    : "none",
              }}
              onMouseEnter={(e) => {
                if (activeTab !== "faq") {
                  e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_200;
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== "faq") {
                  e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_100;
                }
              }}
            >
              FAQ & Support
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              style={{
                padding: "16px 32px",
                borderRadius: 8,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                transition: "all 0.3s",
                backgroundColor:
                  activeTab === "contact"
                    ? FRONTEND_COLORS.PRIMARY_ACCENT
                    : FRONTEND_COLORS.GRAY_100,
                color:
                  activeTab === "contact"
                    ? FRONTEND_COLORS.WHITE
                    : FRONTEND_COLORS.GRAY_700,
                boxShadow:
                  activeTab === "contact"
                    ? `0 4px 12px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`
                    : "none",
              }}
              onMouseEnter={(e) => {
                if (activeTab !== "contact") {
                  e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_200;
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== "contact") {
                  e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_100;
                }
              }}
            >
              Contact & Locations
            </button>
            <button
              onClick={() => setActiveTab("locations")}
              style={{
                padding: "16px 32px",
                borderRadius: 8,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                transition: "all 0.3s",
                backgroundColor:
                  activeTab === "locations"
                    ? FRONTEND_COLORS.PRIMARY_ACCENT
                    : FRONTEND_COLORS.GRAY_100,
                color:
                  activeTab === "locations"
                    ? FRONTEND_COLORS.WHITE
                    : FRONTEND_COLORS.GRAY_700,
                boxShadow:
                  activeTab === "locations"
                    ? `0 4px 12px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`
                    : "none",
              }}
              onMouseEnter={(e) => {
                if (activeTab !== "locations") {
                  e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_200;
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== "locations") {
                  e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_100;
                }
              }}
            >
              Find Salons
            </button>
          </div>

          {activeTab === "faq" && (
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
              <h2
                style={{
                  fontSize: "clamp(28px, 5vw, 40px)",
                  fontWeight: 800,
                  color: FRONTEND_COLORS.GRAY_800,
                  marginBottom: 48,
                  textAlign: "center",
                }}
              >
                Frequently Asked Questions
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))",
                  gap: 32,
                }}
              >
                {faqCategories.map((category) => (
                  <div
                    key={category.id}
                    style={{
                      backgroundColor: FRONTEND_COLORS.WHITE,
                      borderRadius: 16,
                      boxShadow: FRONTEND_COLORS.SHADOW_SM,
                      border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: 24,
                        background: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, ${FRONTEND_COLORS.WHITE})`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 48,
                          height: 48,
                          backgroundColor: FRONTEND_COLORS.HEADER_LOGO_BG,
                          borderRadius: 8,
                          color: FRONTEND_COLORS.WHITE,
                          marginRight: 16,
                          flexShrink: 0,
                        }}
                      >
                        {category.icon}
                      </div>
                      <h3
                        style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: FRONTEND_COLORS.GRAY_800,
                        }}
                      >
                        {category.title}
                      </h3>
                    </div>

                    <div
                      style={{
                        padding: 24,
                        display: "flex",
                        flexDirection: "column",
                        gap: 16,
                      }}
                    >
                      {category.questions.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            borderBottom: `1px solid ${FRONTEND_COLORS.GRAY_100}`,
                            paddingBottom: 16,
                          }}
                        >
                          <button
                            onClick={() => toggleFAQ(item.id)}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              width: "100%",
                              textAlign: "left",
                              padding: "16px 0",
                              fontWeight: 600,
                              color: FRONTEND_COLORS.GRAY_800,
                              border: "none",
                              backgroundColor: "transparent",
                              cursor: "pointer",
                              fontSize: 14,
                              transition: "color 0.3s",
                            }}
                            onMouseEnter={(e) =>
                              (e.target.style.color =
                                FRONTEND_COLORS.HEADER_LOGO_BG)
                            }
                            onMouseLeave={(e) =>
                              (e.target.style.color = FRONTEND_COLORS.GRAY_800)
                            }
                          >
                            <span style={{ paddingRight: 16 }}>
                              {item.question}
                            </span>
                            <svg
                              style={{
                                width: 20,
                                height: 20,
                                transition: "transform 0.3s",
                                transform:
                                  activeFAQ === item.id
                                    ? "rotate(180deg)"
                                    : "rotate(0deg)",
                                flexShrink: 0,
                              }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </button>

                          {activeFAQ === item.id && (
                            <div
                              style={{
                                paddingBottom: 16,
                                color: FRONTEND_COLORS.GRAY_600,
                                lineHeight: 1.6,
                                fontSize: 14,
                              }}
                            >
                              {item.answer}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
              <h2
                style={{
                  fontSize: "clamp(28px, 5vw, 40px)",
                  fontWeight: 800,
                  color: FRONTEND_COLORS.GRAY_800,
                  marginBottom: 48,
                  textAlign: "center",
                }}
              >
                Contact Us & Visit Our Salons
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))",
                  gap: 48,
                  marginBottom: 64,
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      color: FRONTEND_COLORS.GRAY_800,
                      marginBottom: 32,
                    }}
                  >
                    Get In Touch
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 24,
                    }}
                  >
                    {contactMethods.map((method, index) => (
                      <div
                        key={index}
                        style={{
                          backgroundColor: FRONTEND_COLORS.WHITE,
                          padding: 24,
                          borderRadius: 16,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                          border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                          transition: "box-shadow 0.3s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.boxShadow =
                            FRONTEND_COLORS.SHADOW_XL)
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.boxShadow =
                            FRONTEND_COLORS.SHADOW_SM)
                        }
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 16,
                          }}
                        >
                          <div
                            style={{
                              width: 48,
                              height: 48,
                              backgroundColor: FRONTEND_COLORS.HEADER_LOGO_BG,
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: FRONTEND_COLORS.WHITE,
                              flexShrink: 0,
                            }}
                          >
                            {method.icon}
                          </div>
                          <div>
                            <h4
                              style={{
                                fontSize: 18,
                                fontWeight: 700,
                                color: FRONTEND_COLORS.GRAY_800,
                                marginBottom: 8,
                              }}
                            >
                              {method.title}
                            </h4>
                            <p
                              style={{
                                color: FRONTEND_COLORS.GRAY_600,
                                marginBottom: 12,
                                fontSize: 14,
                              }}
                            >
                              {method.description}
                            </p>
                            <div
                              style={{
                                backgroundColor: FRONTEND_COLORS.GRAY_50,
                                padding: 12,
                                borderRadius: 8,
                              }}
                            >
                              <p
                                style={{
                                  fontWeight: 600,
                                  color: FRONTEND_COLORS.GRAY_800,
                                  fontSize: 14,
                                }}
                              >
                                {method.details}
                              </p>
                              <p
                                style={{
                                  fontSize: 12,
                                  color: FRONTEND_COLORS.GRAY_600,
                                  marginTop: 4,
                                }}
                              >
                                {method.availability}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      background: `linear-gradient(to bottom right, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, ${FRONTEND_COLORS.WHITE})`,
                      borderRadius: 16,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      padding: 32,
                      marginTop: 32,
                    }}
                  >
                    <h3
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: FRONTEND_COLORS.GRAY_800,
                        marginBottom: 24,
                      }}
                    >
                      Send us a Message
                    </h3>
                    <form
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 24,
                      }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                          gap: 24,
                        }}
                      >
                        <div>
                          <label
                            style={{
                              display: "block",
                              color: FRONTEND_COLORS.GRAY_700,
                              fontWeight: 600,
                              marginBottom: 8,
                              fontSize: 14,
                            }}
                          >
                            Full Name *
                          </label>
                          <input
                            type="text"
                            required
                            style={{
                              width: "100%",
                              padding: "12px 16px",
                              border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                              borderRadius: 8,
                              fontSize: 14,
                              outline: "none",
                              transition: "all 0.3s",
                            }}
                            onFocus={(e) =>
                              (e.target.style.borderColor =
                                FRONTEND_COLORS.HEADER_LOGO_BG)
                            }
                            onBlur={(e) =>
                              (e.target.style.borderColor =
                                FRONTEND_COLORS.GRAY_300)
                            }
                            placeholder="Enter your full name"
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              display: "block",
                              color: FRONTEND_COLORS.GRAY_700,
                              fontWeight: 600,
                              marginBottom: 8,
                              fontSize: 14,
                            }}
                          >
                            Email Address *
                          </label>
                          <input
                            type="email"
                            required
                            style={{
                              width: "100%",
                              padding: "12px 16px",
                              border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                              borderRadius: 8,
                              fontSize: 14,
                              outline: "none",
                              transition: "all 0.3s",
                            }}
                            onFocus={(e) =>
                              (e.target.style.borderColor =
                                FRONTEND_COLORS.HEADER_LOGO_BG)
                            }
                            onBlur={(e) =>
                              (e.target.style.borderColor =
                                FRONTEND_COLORS.GRAY_300)
                            }
                            placeholder="Enter your email"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            color: FRONTEND_COLORS.GRAY_700,
                            fontWeight: 600,
                            marginBottom: 8,
                            fontSize: 14,
                          }}
                        >
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          style={{
                            width: "100%",
                            padding: "12px 16px",
                            border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                            borderRadius: 8,
                            fontSize: 14,
                            outline: "none",
                            transition: "all 0.3s",
                          }}
                          onFocus={(e) =>
                            (e.target.style.borderColor =
                              FRONTEND_COLORS.HEADER_LOGO_BG)
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor =
                              FRONTEND_COLORS.GRAY_300)
                          }
                          placeholder="+44 123 456 7890"
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            color: FRONTEND_COLORS.GRAY_700,
                            fontWeight: 600,
                            marginBottom: 8,
                            fontSize: 14,
                          }}
                        >
                          Subject *
                        </label>
                        <select
                          style={{
                            width: "100%",
                            padding: "12px 16px",
                            border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                            borderRadius: 8,
                            fontSize: 14,
                            outline: "none",
                            transition: "all 0.3s",
                            backgroundColor: FRONTEND_COLORS.WHITE,
                          }}
                          onFocus={(e) =>
                            (e.target.style.borderColor =
                              FRONTEND_COLORS.HEADER_LOGO_BG)
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor =
                              FRONTEND_COLORS.GRAY_300)
                          }
                        >
                          <option>General Inquiry</option>
                          <option>Booking Assistance</option>
                          <option>Service Feedback</option>
                          <option>Technical Support</option>
                          <option>Complaint</option>
                          <option>Partnership</option>
                        </select>
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            color: FRONTEND_COLORS.GRAY_700,
                            fontWeight: 600,
                            marginBottom: 8,
                            fontSize: 14,
                          }}
                        >
                          Message *
                        </label>
                        <textarea
                          rows="5"
                          required
                          style={{
                            width: "100%",
                            padding: "12px 16px",
                            border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                            borderRadius: 8,
                            fontSize: 14,
                            outline: "none",
                            transition: "all 0.3s",
                            fontFamily: "inherit",
                            resize: "none",
                          }}
                          onFocus={(e) =>
                            (e.target.style.borderColor =
                              FRONTEND_COLORS.HEADER_LOGO_BG)
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor =
                              FRONTEND_COLORS.GRAY_300)
                          }
                          placeholder="Please describe your issue or question in detail..."
                        ></textarea>
                      </div>
                      <button
                        type="submit"
                        style={{
                          width: "100%",
                          backgroundColor: FRONTEND_COLORS.HEADER_LOGO_BG,
                          color: FRONTEND_COLORS.WHITE,
                          padding: 16,
                          borderRadius: 8,
                          fontWeight: 600,
                          border: "none",
                          cursor: "pointer",
                          transition: "all 0.3s",
                          fontSize: 16,
                        }}
                        onMouseEnter={(e) =>
                          (e.target.style.backgroundColor =
                            FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                        }
                        onMouseLeave={(e) =>
                          (e.target.style.backgroundColor =
                            FRONTEND_COLORS.HEADER_LOGO_BG)
                        }
                      >
                        Send Message
                      </button>
                    </form>
                  </div>
                </div>

                <div>
                  <h3
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      color: FRONTEND_COLORS.GRAY_800,
                      marginBottom: 24,
                    }}
                  >
                    Visit Our Manchester Flagship
                  </h3>
                  <div
                    style={{
                      backgroundColor: FRONTEND_COLORS.WHITE,
                      borderRadius: 16,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ height: "400px", width: "100%" }}>
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2374.355646055203!2d-2.247226123027993!3d53.48138747223848!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487bb1c16ecb7cd7%3A0x35dcb3bed8a2f5f1!2sManchester%2C%20UK!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Manchester Salon Location"
                      ></iframe>
                    </div>
                    <div style={{ padding: 24 }}>
                      <h4
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          color: FRONTEND_COLORS.GRAY_800,
                          marginBottom: 16,
                        }}
                      >
                        Manchester City Centre Flagship
                      </h4>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                          color: FRONTEND_COLORS.GRAY_600,
                          fontSize: 14,
                        }}
                      >
                        <p>📍 12 King Street, Manchester M2 6AW</p>
                        <p>📞 +44 161 123 4567</p>
                        <p>🕒 Mon-Sat: 9AM-8PM, Sun: 10AM-6PM</p>
                        <p>🚗 Valet Parking Available</p>
                        <p>♿ Fully Accessible</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "locations" && (
            <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
              <h2
                style={{
                  fontSize: "clamp(28px, 5vw, 40px)",
                  fontWeight: 800,
                  color: FRONTEND_COLORS.GRAY_800,
                  marginBottom: 48,
                  textAlign: "center",
                }}
              >
                Find Your Perfect Salon Experience
              </h2>

              <div
                style={{
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  borderRadius: 16,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  padding: 32,
                  marginBottom: 48,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: 24,
                  }}
                >
                  <svg
                    style={{
                      width: 32,
                      height: 32,
                      color: FRONTEND_COLORS.HEADER_LOGO_BG,
                      marginRight: 12,
                    }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <h3
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      color: FRONTEND_COLORS.GRAY_800,
                    }}
                  >
                    Global Salon Locator
                  </h3>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                    gap: 24,
                    marginBottom: 24,
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        color: FRONTEND_COLORS.GRAY_700,
                        fontWeight: 600,
                        marginBottom: 8,
                        fontSize: 14,
                      }}
                    >
                      City, Postcode or Region
                    </label>
                    <input
                      type="text"
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                        borderRadius: 8,
                        fontSize: 14,
                        outline: "none",
                        transition: "all 0.3s",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor =
                          FRONTEND_COLORS.HEADER_LOGO_BG)
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
                      }
                      placeholder="e.g., Manchester, M2 6AW, or UK"
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        color: FRONTEND_COLORS.GRAY_700,
                        fontWeight: 600,
                        marginBottom: 8,
                        fontSize: 14,
                      }}
                    >
                      Services Needed
                    </label>
                    <select
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                        borderRadius: 8,
                        fontSize: 14,
                        outline: "none",
                        transition: "all 0.3s",
                        backgroundColor: FRONTEND_COLORS.WHITE,
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor =
                          FRONTEND_COLORS.HEADER_LOGO_BG)
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
                      }
                    >
                      <option>All Services</option>
                      <option>Haircut & Styling</option>
                      <option>Hair Coloring</option>
                      <option>Beard Grooming</option>
                      <option>Facial Treatments</option>
                      <option>Traditional Shaves</option>
                      <option>Premium Packages</option>
                      <option>Skin Treatments</option>
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        color: FRONTEND_COLORS.GRAY_700,
                        fontWeight: 600,
                        marginBottom: 8,
                        fontSize: 14,
                      }}
                    >
                      Salon Features
                    </label>
                    <select
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
                        borderRadius: 8,
                        fontSize: 14,
                        outline: "none",
                        transition: "all 0.3s",
                        backgroundColor: FRONTEND_COLORS.WHITE,
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor =
                          FRONTEND_COLORS.HEADER_LOGO_BG)
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
                      }
                    >
                      <option>Any Features</option>
                      <option>Parking Available</option>
                      <option>Wheelchair Access</option>
                      <option>Private Suites</option>
                      <option>Refreshment Bar</option>
                      <option>Business Facilities</option>
                      <option>Event Space</option>
                    </select>
                  </div>
                </div>

                <button
                  style={{
                    width: "100%",
                    backgroundColor: FRONTEND_COLORS.HEADER_LOGO_BG,
                    color: FRONTEND_COLORS.WHITE,
                    padding: 16,
                    borderRadius: 8,
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                    transition: "all 0.3s",
                    fontSize: 16,
                  }}
                  onMouseEnter={(e) =>
                    (e.target.style.backgroundColor =
                      FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.backgroundColor =
                      FRONTEND_COLORS.HEADER_LOGO_BG)
                  }
                >
                  Search 40+ Salons Worldwide
                </button>
              </div>

              <div style={{ marginBottom: 48 }}>
                <h3
                  style={{
                    fontSize: "clamp(24px, 5vw, 32px)",
                    fontWeight: 800,
                    color: FRONTEND_COLORS.GRAY_800,
                    marginBottom: 32,
                    textAlign: "center",
                  }}
                >
                  Manchester Locations
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                    gap: 32,
                  }}
                >
                  {manchesterSalons.map((salon, index) => (
                    <div
                      key={index}
                      style={{
                        backgroundColor: FRONTEND_COLORS.WHITE,
                        borderRadius: 16,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        overflow: "hidden",
                        transition: "all 0.3s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 12px 24px rgba(0,0,0,0.12)";
                        e.currentTarget.style.transform = "translateY(-8px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(0,0,0,0.08)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <div style={{ padding: 24 }}>
                        <h4
                          style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: FRONTEND_COLORS.GRAY_800,
                            marginBottom: 12,
                          }}
                        >
                          {salon.name}
                        </h4>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            marginBottom: 16,
                          }}
                        >
                          <p
                            style={{
                              color: FRONTEND_COLORS.GRAY_600,
                              display: "flex",
                              alignItems: "flex-start",
                              fontSize: 14,
                            }}
                          >
                            <svg
                              style={{
                                width: 20,
                                height: 20,
                                color: FRONTEND_COLORS.HEADER_LOGO_BG,
                                marginRight: 8,
                                marginTop: 2,
                                flexShrink: 0,
                              }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                            </svg>
                            {salon.address}
                          </p>
                          <p
                            style={{
                              color: FRONTEND_COLORS.GRAY_600,
                              display: "flex",
                              alignItems: "flex-start",
                              fontSize: 14,
                            }}
                          >
                            <svg
                              style={{
                                width: 20,
                                height: 20,
                                color: FRONTEND_COLORS.HEADER_LOGO_BG,
                                marginRight: 8,
                                marginTop: 2,
                                flexShrink: 0,
                              }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                              />
                            </svg>
                            {salon.phone}
                          </p>
                          <p
                            style={{
                              color: FRONTEND_COLORS.GRAY_600,
                              display: "flex",
                              alignItems: "flex-start",
                              fontSize: 14,
                            }}
                          >
                            <svg
                              style={{
                                width: 20,
                                height: 20,
                                color: FRONTEND_COLORS.HEADER_LOGO_BG,
                                marginRight: 8,
                                marginTop: 2,
                                flexShrink: 0,
                              }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {salon.hours}
                          </p>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <h5
                            style={{
                              fontWeight: 600,
                              color: FRONTEND_COLORS.GRAY_800,
                              marginBottom: 8,
                              fontSize: 14,
                            }}
                          >
                            Services:
                          </h5>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 4,
                            }}
                          >
                            {salon.services.map((service, i) => (
                              <span
                                key={i}
                                style={{
                                  backgroundColor:
                                    FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG,
                                  color: FRONTEND_COLORS.GRAY_700,
                                  padding: "6px 12px",
                                  borderRadius: 4,
                                  fontSize: 12,
                                }}
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h5
                            style={{
                              fontWeight: 600,
                              color: FRONTEND_COLORS.GRAY_800,
                              marginBottom: 8,
                              fontSize: 14,
                            }}
                          >
                            Features:
                          </h5>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 4,
                            }}
                          >
                            {salon.features.map((feature, i) => (
                              <span
                                key={i}
                                style={{
                                  backgroundColor: FRONTEND_COLORS.GRAY_100,
                                  color: FRONTEND_COLORS.GRAY_600,
                                  padding: "6px 12px",
                                  borderRadius: 4,
                                  fontSize: 12,
                                }}
                              >
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          borderTop: `1px solid ${FRONTEND_COLORS.GRAY_100}`,
                          padding: 16,
                        }}
                      >
                        <button
                          style={{
                            width: "100%",
                            backgroundColor: FRONTEND_COLORS.HEADER_LOGO_BG,
                            color: FRONTEND_COLORS.WHITE,
                            padding: 12,
                            borderRadius: 8,
                            fontWeight: 600,
                            border: "none",
                            cursor: "pointer",
                            transition: "all 0.3s",
                            fontSize: 14,
                          }}
                          onMouseEnter={(e) =>
                            (e.target.style.backgroundColor =
                              FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                          }
                          onMouseLeave={(e) =>
                            (e.target.style.backgroundColor =
                              FRONTEND_COLORS.HEADER_LOGO_BG)
                          }
                        >
                          Book This Location
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  textAlign: "center",
                  background: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG}, ${FRONTEND_COLORS.WHITE})`,
                  borderRadius: 16,
                  padding: 32,
                }}
              >
                <h3
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: FRONTEND_COLORS.GRAY_800,
                    marginBottom: 16,
                  }}
                >
                  Global Presence
                </h3>
                <p
                  style={{
                    color: FRONTEND_COLORS.GRAY_600,
                    marginBottom: 24,
                    fontSize: 16,
                    lineHeight: 1.6,
                  }}
                >
                  With 40+ salons across 15 countries, we bring world-class
                  grooming experiences to major cities worldwide.
                </p>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: 16,
                  }}
                >
                  {[
                    { title: "United Kingdom", count: "8 Locations" },
                    { title: "United States", count: "12 Locations" },
                    { title: "Canada", count: "5 Locations" },
                    { title: "Australia", count: "4 Locations" },
                  ].map((location, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: FRONTEND_COLORS.WHITE,
                        padding: 16,
                        borderRadius: 8,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                        fontSize: 14,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 600,
                          color: FRONTEND_COLORS.HEADER_LOGO_BG,
                          marginBottom: 4,
                        }}
                      >
                        {location.title}
                      </div>
                      <div style={{ color: FRONTEND_COLORS.GRAY_600 }}>
                        {location.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Help;
