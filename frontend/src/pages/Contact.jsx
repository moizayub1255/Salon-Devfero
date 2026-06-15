import React, { useState, useEffect } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  Send,
  Loader,
  ArrowRight,
} from "lucide-react";

import Layout from "../components/Layout";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [activeField, setActiveField] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const contactInfo = [
    {
      icon: <Phone size={32} />,
      label: "Phone",
      lines: ["+1 (555) 123-4567", "+1 (555) 987-6543"],
    },
    {
      icon: <MapPin size={32} />,
      label: "Location",
      lines: ["123 Luxury Avenue", "New York, NY 10001"],
    },
    {
      icon: <Mail size={32} />,
      label: "Email",
      lines: ["info@salondevfero.com"],
    },
    {
      icon: <Clock size={32} />,
      label: "Hours",
      lines: ["Mon–Fri: 9:00 AM – 8:00 PM", "Sat–Sun: 10:00 AM – 6:00 PM"],
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSubmitStatus({
        type: "success",
        message: "Message sent! We'll be in touch within 24 hours.",
      });
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldStyle = (fieldName) => ({
    width: "100%",
    padding: "14px 16px",
    borderRadius: "10px",
    border: `1.5px solid ${activeField === fieldName ? FRONTEND_COLORS.PRIMARY_ACCENT : FRONTEND_COLORS.GRAY_200}`,
    backgroundColor: FRONTEND_COLORS.WHITE,
    color: FRONTEND_COLORS.GRAY_800,
    outline: "none",
    fontSize: "14px",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxShadow:
      activeField === fieldName
        ? `0 0 0 4px ${FRONTEND_COLORS.PRIMARY_ACCENT}18`
        : "none",
  });

  return (
    <Layout>
      <div
        style={{
          backgroundColor: FRONTEND_COLORS.WHITE,
          minHeight: "100vh",
          color: FRONTEND_COLORS.GRAY_800,
        }}
      >
        {/* ── HERO STRIP ── */}
        <section
          style={{
            background: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT}14 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}0a 100%)`,
            borderBottom: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
            padding: isMobile ? "48px 20px 40px" : "72px 40px 64px",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Decorative blobs */}
          <div
            style={{
              position: "absolute",
              top: "-80px",
              left: "-80px",
              width: 320,
              height: 320,
              borderRadius: "50%",
              background: `${FRONTEND_COLORS.PRIMARY_ACCENT}18`,
              filter: "blur(80px)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-60px",
              right: "-60px",
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: `${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}14`,
              filter: "blur(70px)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 1,
              maxWidth: 680,
              margin: "0 auto",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "6px 18px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "2.5px",
                textTransform: "uppercase",
                color: FRONTEND_COLORS.PRIMARY_ACCENT,
                border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}44`,
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}10`,
                marginBottom: 24,
              }}
            >
              Get In Touch
            </span>

            <h1
              style={{
                fontSize: "clamp(36px, 5vw, 58px)",
                fontWeight: 800,
                lineHeight: 1.15,
                marginBottom: 16,
                color: FRONTEND_COLORS.GRAY_800,
              }}
            >
              Let's Talk About Your{" "}
              <span
                style={{
                  backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Beauty Journey
              </span>
            </h1>

            <p
              style={{
                fontSize: isMobile ? 15 : 17,
                color: FRONTEND_COLORS.GRAY_500,
                lineHeight: 1.7,
              }}
            >
              Questions, bookings, or just want to say hello — we're here for
              all of it.
            </p>
          </div>
        </section>

        {/* ── CONTACT CARDS ── */}
        <section
          style={{
            padding: isMobile ? "40px 20px 0" : "56px 40px 0",
            maxWidth: 1400,
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile
                ? "1fr"
                : "repeat(auto-fit, minmax(220px, 1fr))",
              gap: isMobile ? 16 : 20,
            }}
          >
            {contactInfo.map((info, i) => (
              <div
                key={i}
                style={{
                  padding: "28px 24px",
                  borderRadius: 16,
                  border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                  transition: "box-shadow 0.2s, transform 0.2s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 8px 28px ${FRONTEND_COLORS.PRIMARY_ACCENT}22`;
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 2px 12px rgba(0,0,0,0.04)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}18`,
                    color: FRONTEND_COLORS.PRIMARY_ACCENT,
                    marginBottom: 16,
                  }}
                >
                  {info.icon}
                </div>
                <p
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "1.8px",
                    textTransform: "uppercase",
                    color: FRONTEND_COLORS.GRAY_500,
                    marginBottom: 8,
                  }}
                >
                  {info.label}
                </p>
                {info.lines.map((line, idx) => (
                  <p
                    key={idx}
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: FRONTEND_COLORS.PRIMARY_ACCENT,
                      lineHeight: 1.7,
                    }}
                  >
                    {line}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* ── FORM + MAP ── */}
        <section
          style={{
            padding: isMobile ? "40px 20px 60px" : "56px 40px 80px",
            maxWidth: 1400,
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
              gap: isMobile ? 32 : 48,
              alignItems: "start",
            }}
          >
            {/* FORM SIDE */}
            <div
              style={{
                backgroundColor: FRONTEND_COLORS.WHITE,
                borderRadius: 20,
                border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                padding: isMobile ? "32px 24px" : "40px 36px",
                boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ marginBottom: 32 }}>
                <h2
                  style={{
                    fontSize: isMobile ? 24 : 28,
                    fontWeight: 800,
                    color: FRONTEND_COLORS.GRAY_800,
                    marginBottom: 10,
                  }}
                >
                  Send a Message
                </h2>
                <div
                  style={{
                    height: 3,
                    width: 48,
                    borderRadius: 99,
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                  }}
                />
              </div>

              <form
                onSubmit={handleSubmit}
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 6 }}
                  >
                    <label
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: FRONTEND_COLORS.GRAY_500,
                        letterSpacing: "0.8px",
                      }}
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      style={fieldStyle("name")}
                      onFocus={() => setActiveField("name")}
                      onBlur={() => setActiveField(null)}
                    />
                  </div>
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 6 }}
                  >
                    <label
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: FRONTEND_COLORS.GRAY_500,
                        letterSpacing: "0.8px",
                      }}
                    >
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      placeholder="jane@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      style={fieldStyle("email")}
                      onFocus={() => setActiveField("email")}
                      onBlur={() => setActiveField(null)}
                    />
                  </div>
                </div>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <label
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: FRONTEND_COLORS.GRAY_500,
                      letterSpacing: "0.8px",
                    }}
                  >
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                    style={fieldStyle("phone")}
                    onFocus={() => setActiveField("phone")}
                    onBlur={() => setActiveField(null)}
                  />
                </div>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <label
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: FRONTEND_COLORS.GRAY_500,
                      letterSpacing: "0.8px",
                    }}
                  >
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    placeholder="How can we help?"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    style={fieldStyle("subject")}
                    onFocus={() => setActiveField("subject")}
                    onBlur={() => setActiveField(null)}
                  />
                </div>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <label
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: FRONTEND_COLORS.GRAY_500,
                      letterSpacing: "0.8px",
                    }}
                  >
                    Message *
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    placeholder="Tell us about your visit..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                    style={{ ...fieldStyle("message"), resize: "none" }}
                    onFocus={() => setActiveField("message")}
                    onBlur={() => setActiveField(null)}
                  />
                </div>

                {submitStatus && (
                  <div
                    style={{
                      padding: "12px 16px",
                      borderRadius: 10,
                      fontSize: 13,
                      backgroundColor:
                        submitStatus.type === "success"
                          ? `${FRONTEND_COLORS.SUCCESS}18`
                          : `${FRONTEND_COLORS.ERROR}18`,
                      color:
                        submitStatus.type === "success"
                          ? FRONTEND_COLORS.SUCCESS
                          : FRONTEND_COLORS.ERROR,
                      border: `1px solid ${submitStatus.type === "success" ? FRONTEND_COLORS.SUCCESS : FRONTEND_COLORS.ERROR}33`,
                    }}
                  >
                    {submitStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    marginTop: 4,
                    padding: isMobile ? "13px 20px" : "15px 24px",
                    borderRadius: 12,
                    border: "none",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    fontWeight: 700,
                    fontSize: isMobile ? 14 : 15,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    color: FRONTEND_COLORS.WHITE,
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                    opacity: isSubmitting ? 0.75 : 1,
                    transition: "transform 0.15s, opacity 0.2s",
                    transform: "scale(1)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting)
                      e.currentTarget.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader size={17} className="animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send size={17} /> Send Message
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* MAP + INFO SIDE */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: isMobile ? 20 : 24,
              }}
            >
              <div style={{ marginBottom: 4 }}>
                <h2
                  style={{
                    fontSize: isMobile ? 24 : 28,
                    fontWeight: 800,
                    color: FRONTEND_COLORS.GRAY_800,
                    marginBottom: 10,
                  }}
                >
                  Visit Us
                </h2>
                <div
                  style={{
                    height: 3,
                    width: 48,
                    borderRadius: 99,
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                  }}
                />
              </div>

              {/* Map */}
              <div
                style={{
                  borderRadius: 20,
                  overflow: "hidden",
                  border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}33`,
                  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
                  height: isMobile ? 250 : 320,
                }}
              >
                <iframe
                  title="Salon Devfero Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.2219901290355!2d-74.00601!3d40.71728!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a22a3855555%3A0xYourLocationCode!2s123%20Luxury%20Avenue%2C%20New%20York%2C%20NY%2010001!5e0!3m2!1sen!2sus!4v1625097600000"
                  width="100%"
                  height="100%"
                  style={{ border: 0, display: "block" }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Response time card */}
              <div
                style={{
                  padding: isMobile ? "24px 20px" : "28px 28px",
                  borderRadius: 16,
                  border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
                  backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}08`,
                  boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                }}
              >
                <h3
                  style={{
                    fontSize: isMobile ? 14 : 15,
                    fontWeight: 700,
                    color: FRONTEND_COLORS.PRIMARY_ACCENT,
                    marginBottom: 16,
                  }}
                >
                  Response Times
                </h3>
                {[
                  "Email replies within 24 hours",
                  "Phone support during business hours",
                  "Live chat available on website",
                ].map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "9px 0",
                      borderBottom:
                        i < 2
                          ? `1px solid ${FRONTEND_COLORS.GRAY_200}`
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        flexShrink: 0,
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    />
                    <span
                      style={{ fontSize: 14, color: FRONTEND_COLORS.GRAY_600 }}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA card */}
              <div
                style={{
                  padding: isMobile ? "28px 24px" : "32px 28px",
                  borderRadius: 16,
                  backgroundImage: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT}18, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}10)`,
                  border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}33`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <h3
                  style={{
                    fontSize: isMobile ? 18 : 20,
                    fontWeight: 800,
                    color: FRONTEND_COLORS.GRAY_800,
                  }}
                >
                  Ready to Transform?
                </h3>
                <p
                  style={{
                    fontSize: isMobile ? 13 : 14,
                    color: FRONTEND_COLORS.GRAY_600,
                    lineHeight: 1.6,
                  }}
                >
                  Our expert team is ready to help you discover your best self.
                </p>
                <button
                  style={{
                    alignSelf: "flex-start",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: isMobile ? "10px 18px" : "11px 22px",
                    borderRadius: 10,
                    border: "none",
                    cursor: "pointer",
                    fontSize: isMobile ? 13 : 14,
                    fontWeight: 700,
                    color: FRONTEND_COLORS.WHITE,
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                    transition: "transform 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.03)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  Book a Consultation <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Contact;
