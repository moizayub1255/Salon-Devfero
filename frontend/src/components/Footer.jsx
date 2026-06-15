import React from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Instagram,
  Facebook,
  Music2,
  Phone,
  MapPin,
  Clock3,
} from "lucide-react";
import { useSettings } from "../context/SettingsContext";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Footer = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const { getSalonName, getSalonLogo } = useSettings();

  const footerLinks = [
    {
      title: "Company",
      items: [
        { label: "About Us", to: "/about" },
        { label: "Our Experts", to: "/about" },
        { label: "Pricing", to: "/services" },
        { label: "Careers", to: "/about" },
      ],
    },
    {
      title: "Services",
      items: [
        { label: "Hair Styling", to: "/services" },
        { label: "Facials", to: "/services" },
        { label: "Bridal Makeup", to: "/services" },
        { label: "Spa Therapy", to: "/services" },
      ],
    },
    {
      title: "Resources",
      items: [
        { label: "FAQs", to: "/help" },
        { label: "Support", to: "/help" },
        { label: "Contact Us", to: "/contact" },
        { label: "Privacy Policy", to: "/help" },
      ],
    },
  ];

  const socials = [
    {
      icon: <Instagram size={18} />,
      link: "/",
    },
    {
      icon: <Facebook size={18} />,
      link: "/",
    },
    {
      icon: <Music2 size={18} />,
      link: "/",
    },
  ];

  return (
    <footer
      className="relative overflow-hidden"
      style={{ backgroundColor: FRONTEND_COLORS.FOOTER_BG }}
    >
      {/* BACKGROUND */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(circle at top left, ${FRONTEND_COLORS.FOOTER_ACCENT} 0%, transparent 30%), radial-gradient(circle at bottom right, ${FRONTEND_COLORS.FOOTER_ACCENT} 0%, transparent 30%)`,
        }}
      />

      <div className="relative max-w-[1700px] mx-auto px-6 lg:px-10">
        {/* MAIN FOOTER */}
        <div className="pt-12 pb-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-16">
            {/* LEFT */}
            <div>
              {/* BRAND */}
              <Link to="/" className="flex items-center gap-5 group">
                {getSalonLogo() ? (
                  <div
                    className="w-20 h-20 rounded-[28px] overflow-hidden border"
                    style={{
                      borderColor: FRONTEND_COLORS.FOOTER_TEXT,
                      // opacity: 0.1,
                    }}
                  >
                    <img
                      src={getSalonLogo()}
                      alt="logo"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    />
                  </div>
                ) : (
                  <div
                    className="w-20 h-20 rounded-[28px] flex items-center justify-center text-black text-3xl font-bold"
                    style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                  >
                    {getSalonName()?.charAt(0)}
                  </div>
                )}

                <div>
                  <h2
                    className="text-4xl font-bold"
                    style={{ color: FRONTEND_COLORS.FOOTER_TEXT }}
                  >
                    {getSalonName()}
                  </h2>

                  <p
                    className="tracking-[5px] uppercase text-xs mt-2"
                    style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                  >
                    Luxury Salon & Spa
                  </p>
                </div>
              </Link>

              <p
                className="text-lg leading-relaxed mt-8 max-w-2xl"
                style={{ color: FRONTEND_COLORS.FOOTER_TEXT_SECONDARY }}
              >
                Experience the perfect blend of elegance, beauty, and relaxation
                through premium salon treatments designed to elevate your
                confidence and style.
              </p>

              {/* CONTACT CARDS */}
              <div className="grid sm:grid-cols-3 gap-5 mt-10">
                {[
                  {
                    icon: <Phone size={20} />,
                    title: "Phone",
                    text: "+44 1234567",
                  },
                  {
                    icon: <MapPin size={20} />,
                    title: "Location",
                    text: "Manchester",
                  },
                  {
                    icon: <Clock3 size={20} />,
                    title: "Timing",
                    text: "9AM - 9PM",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="border rounded-3xl p-5 transition-all duration-300"
                    style={{
                      backgroundColor: `${FRONTEND_COLORS.WHITE}0a`,
                      borderColor: `${FRONTEND_COLORS.WHITE}1a`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = `${FRONTEND_COLORS.PRIMARY_ACCENT}66`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = `${FRONTEND_COLORS.WHITE}1a`;
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                      style={{
                        backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1a`,
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    >
                      {item.icon}
                    </div>

                    <h4
                      className="font-semibold text-lg mb-1"
                      style={{ color: FRONTEND_COLORS.FOOTER_TEXT }}
                    >
                      {item.title}
                    </h4>

                    <p
                      style={{ color: FRONTEND_COLORS.FOOTER_TEXT_SECONDARY }}
                      className="text-sm"
                    >
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-10">
              {footerLinks.map((section, index) => (
                <div key={index}>
                  <h3
                    className="text-xl font-semibold mb-6"
                    style={{ color: FRONTEND_COLORS.FOOTER_TEXT }}
                  >
                    {section.title}
                  </h3>

                  <ul className="space-y-4">
                    {section.items.map((item, i) => (
                      <li key={i}>
                        <Link
                          to={item.to}
                          className="flex items-center gap-2 group transition-all duration-300"
                          style={{
                            color: FRONTEND_COLORS.FOOTER_TEXT_SECONDARY,
                          }}
                          onClick={(e) => {
                            // Prevent the “same page” feel when navigating between routes
                            // from a scrolled position inside the footer.
                            e.preventDefault();
                            navigate(item.to, { replace: false });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color =
                              FRONTEND_COLORS.PRIMARY_ACCENT;
                            e.currentTarget.querySelector(
                              ".dot",
                            ).style.backgroundColor =
                              FRONTEND_COLORS.PRIMARY_ACCENT;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color =
                              FRONTEND_COLORS.FOOTER_TEXT_SECONDARY;
                            e.currentTarget.querySelector(
                              ".dot",
                            ).style.backgroundColor =
                              `${FRONTEND_COLORS.PRIMARY_ACCENT}80`;
                          }}
                        >
                          <span
                            className="dot w-1.5 h-1.5 rounded-full transition-colors"
                            style={{
                              backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}80`,
                            }}
                          />
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM */}
          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-6">
            <p className="text-gray-500 text-center">
              © {currentYear} {getSalonName()}. All rights reserved.
            </p>

            {/* SOCIALS */}
            <div className="flex items-center gap-4">
              {socials.map((social, i) => (
                <Link
                  key={i}
                  to={social.link}
                  className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-gray-300 hover:bg-[#C59D5F] hover:text-black hover:border-[#C59D5F] transition-all duration-300 hover:-translate-y-1"
                >
                  {social.icon}
                </Link>
              ))}
            </div>

            {/* EXTRA LINKS */}
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500">
              <Link to="/" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>

              <Link to="/" className="hover:text-white transition-colors">
                Terms & Conditions
              </Link>

              <Link to="/" className="hover:text-white transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
