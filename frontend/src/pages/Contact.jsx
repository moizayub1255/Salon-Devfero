import React, { useState } from "react";
import { Mail, MapPin, Phone, Clock, Send, Loader } from "lucide-react";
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

  const contactInfo = [
    {
      icon: <Phone size={24} />,
      title: "Phone",
      details: ["+1 (555) 123-4567", "+1 (555) 987-6543"],
      description: "Call us during business hours",
    },
    {
      icon: <MapPin size={24} />,
      title: "Location",
      details: ["123 Luxury Avenue", "New York, NY 10001"],
      description: "Visit our flagship salon",
    },
    {
      icon: <Mail size={24} />,
      title: "Email",
      details: ["info@salondevfero.com", "support@salondevfero.com"],
      description: "Send us a message",
    },
    {
      icon: <Clock size={24} />,
      title: "Hours",
      details: [
        "Mon - Fri: 9:00 AM - 8:00 PM",
        "Sat - Sun: 10:00 AM - 6:00 PM",
      ],
      description: "We're open 7 days a week",
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      // Simulate API call - replace with your actual API endpoint
      await new Promise((resolve) => setTimeout(resolve, 1500));

      console.log("Form submitted:", formData);
      setSubmitStatus({
        type: "success",
        message:
          "Thank you! Your message has been sent successfully. We'll get back to you soon.",
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      setSubmitStatus({
        type: "error",
        message: "Failed to send message. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div
        className="min-h-screen text-white"
        style={{ backgroundColor: FRONTEND_COLORS.FOOTER_BG }}
      >
        {/* HERO SECTION */}
        <section className="relative px-6 lg:px-10 pt-16 pb-20">
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `radial-gradient(circle at top left, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, transparent 30%), radial-gradient(circle at bottom right, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, transparent 30%)`,
            }}
          />

          <div className="relative max-w-[1700px] mx-auto text-center">
            <div className="inline-block mb-6">
              <span
                className="text-sm font-semibold tracking-[3px] uppercase"
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              >
                Get In Touch
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Let's Talk About Your{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                }}
              >
                Beauty Journey
              </span>
            </h1>

            <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto">
              Have questions or want to book a service? We're here to help.
              Reach out to us through any of our contact channels or fill out
              the form below.
            </p>
          </div>
        </section>

        {/* CONTACT INFO CARDS */}
        <section className="px-6 lg:px-10 py-16">
          <div className="max-w-[1700px] mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {contactInfo.map((info, index) => (
                <div
                  key={index}
                  className="group relative p-8 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border transition-all duration-500 backdrop-blur-sm"
                  style={{
                    borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = `${FRONTEND_COLORS.PRIMARY_ACCENT}4d`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                  }}
                >
                  {/* GLOW EFFECT */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 rounded-2xl blur-xl transition-opacity duration-500"
                    style={{
                      backgroundImage: `linear-gradient(to bottom right, ${FRONTEND_COLORS.PRIMARY_ACCENT}33, transparent)`,
                    }}
                  />

                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors duration-300"
                      style={{
                        backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1a`,
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    >
                      {info.icon}
                    </div>

                    <h3 className="text-xl font-semibold mb-3">{info.title}</h3>

                    <div className="space-y-1 mb-4">
                      {info.details.map((detail, idx) => (
                        <p
                          key={idx}
                          className="font-medium"
                          style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                        >
                          {detail}
                        </p>
                      ))}
                    </div>

                    <p className="text-gray-400 text-sm">{info.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT FORM & MAP SECTION */}
        <section className="px-6 lg:px-10 py-20">
          <div className="max-w-[1700px] mx-auto">
            <div className="grid lg:grid-cols-2 gap-16">
              {/* CONTACT FORM */}
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold mb-2">
                  Send us a Message
                </h2>
                <div
                  className="h-1 w-16 mb-8"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, transparent)`,
                  }}
                />

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    {/* NAME */}
                    <div className="sm:col-span-1">
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        Your Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        required
                        className="w-full px-4 py-3 rounded-lg bg-white/[0.05] border text-white placeholder-gray-500 transition-all duration-300"
                        style={{
                          borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor =
                            FRONTEND_COLORS.PRIMARY_ACCENT;
                          e.target.style.backgroundColor =
                            "rgba(255,255,255,0.08)";
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                          e.target.style.backgroundColor =
                            "rgba(255,255,255,0.05)";
                        }}
                      />
                    </div>

                    {/* EMAIL */}
                    <div className="sm:col-span-1">
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        Your Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        required
                        className="w-full px-4 py-3 rounded-lg bg-white/[0.05] border text-white placeholder-gray-500 transition-all duration-300"
                        style={{
                          borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor =
                            FRONTEND_COLORS.PRIMARY_ACCENT;
                          e.target.style.backgroundColor =
                            "rgba(255,255,255,0.08)";
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                          e.target.style.backgroundColor =
                            "rgba(255,255,255,0.05)";
                        }}
                      />
                    </div>
                  </div>

                  {/* PHONE */}
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-300">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-4 py-3 rounded-lg bg-white/[0.05] border text-white placeholder-gray-500 transition-all duration-300"
                      style={{
                        borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT;
                        e.target.style.backgroundColor =
                          "rgba(255,255,255,0.08)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                        e.target.style.backgroundColor =
                          "rgba(255,255,255,0.05)";
                      }}
                    />
                  </div>

                  {/* SUBJECT */}
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-300">
                      Subject
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="e.g., Booking Inquiry, Special Event"
                      required
                      className="w-full px-4 py-3 rounded-lg bg-white/[0.05] border text-white placeholder-gray-500 transition-all duration-300"
                      style={{
                        borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT;
                        e.target.style.backgroundColor =
                          "rgba(255,255,255,0.08)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                        e.target.style.backgroundColor =
                          "rgba(255,255,255,0.05)";
                      }}
                    />
                  </div>

                  {/* MESSAGE */}
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-300">
                      Message
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us more about your inquiry..."
                      rows="6"
                      required
                      className="w-full px-4 py-3 rounded-lg bg-white/[0.05] border text-white placeholder-gray-500 transition-all duration-300 resize-none"
                      style={{
                        borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT;
                        e.target.style.backgroundColor =
                          "rgba(255,255,255,0.08)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                        e.target.style.backgroundColor =
                          "rgba(255,255,255,0.05)";
                      }}
                    />
                  </div>

                  {/* STATUS MESSAGE */}
                  {submitStatus && (
                    <div
                      className={`p-4 rounded-lg text-sm font-medium ${
                        submitStatus.type === "success"
                          ? "bg-green-500/20 text-green-400 border border-green-500/30"
                          : "bg-red-500/20 text-red-400 border border-red-500/30"
                      }`}
                    >
                      {submitStatus.message}
                    </div>
                  )}

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 px-6 rounded-lg text-black font-semibold transform hover:scale-105 transition-all duration-300 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{
                      backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = `0 0 30px ${FRONTEND_COLORS.PRIMARY_ACCENT}4d`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader size={18} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* MAP SECTION */}
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold mb-2">
                  Visit Us
                </h2>
                <div
                  className="h-1 w-16 mb-8"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, transparent)`,
                  }}
                />

                <div
                  className="relative h-96 lg:h-full rounded-2xl overflow-hidden border group"
                  style={{ borderColor: `${FRONTEND_COLORS.WHITE}1a` }}
                >
                  {/* IFRAME MAP */}
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.2219901290355!2d-74.00601592346499!3d40.71277507137068!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a22a3855555%3A0xe36f94f1c50c075f!2s123%20Main%20St%2C%20New%20York%2C%20NY%2010001!5e0!3m2!1sen!2sus!4v1234567890"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* OVERLAY INFO */}
                  <div
                    className="absolute bottom-0 left-0 right-0 p-6"
                    style={{
                      backgroundImage: `linear-gradient(to top, ${FRONTEND_COLORS.FOOTER_BG}, ${FRONTEND_COLORS.FOOTER_BG}b3, transparent)`,
                    }}
                  >
                    <p
                      className="font-semibold"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    >
                      Our Main Location
                    </p>
                    <p
                      className="mt-1"
                      style={{ color: FRONTEND_COLORS.WHITE }}
                    >
                      123 Luxury Avenue, New York, NY 10001
                    </p>
                  </div>
                </div>

                {/* QUICK RESPONSE INFO */}
                <div
                  className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border"
                  style={{ borderColor: `${FRONTEND_COLORS.WHITE}1a` }}
                >
                  <p
                    className="mb-4"
                    style={{ color: FRONTEND_COLORS.FOOTER_TEXT_SECONDARY }}
                  >
                    <span
                      className="font-semibold"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    >
                      Quick Response Time
                    </span>
                  </p>
                  <ul
                    className="space-y-2 text-sm"
                    style={{ color: FRONTEND_COLORS.FOOTER_TEXT_SECONDARY }}
                  >
                    <li className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        }}
                      />
                      Email responses within 24 hours
                    </li>
                    <li className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        }}
                      />
                      Phone support during business hours
                    </li>
                    <li className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        }}
                      />
                      Live chat available on our website
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="px-6 lg:px-10 py-20">
          <div className="max-w-[1700px] mx-auto">
            <div
              className="relative p-12 rounded-3xl border overflow-hidden"
              style={{
                backgroundImage: `linear-gradient(to bottom right, ${FRONTEND_COLORS.PRIMARY_ACCENT}33, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK}1a)`,
                borderColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}4d`,
              }}
            >
              <div
                className="absolute inset-0 opacity-[0.05]"
                style={{
                  backgroundImage: `radial-gradient(circle at top left, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, transparent 30%)`,
                }}
              />

              <div className="relative text-center max-w-2xl mx-auto">
                <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                  Ready to Transform?
                </h2>
                <p
                  className="mb-8"
                  style={{ color: FRONTEND_COLORS.FOOTER_TEXT_SECONDARY }}
                >
                  Our expert team is ready to help you discover your best self.
                  Book a consultation with us today.
                </p>
                <button
                  className="px-8 py-4 rounded-lg text-black font-semibold transform hover:scale-105 transition-all duration-300"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${FRONTEND_COLORS.PRIMARY_ACCENT}, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK})`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0 0 30px ${FRONTEND_COLORS.PRIMARY_ACCENT}4d`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  Book a Consultation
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
