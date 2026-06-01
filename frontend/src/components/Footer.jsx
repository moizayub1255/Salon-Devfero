import React from "react";
import { Link } from "react-router-dom";
import {
  Instagram,
  Facebook,
  Music2,
  Phone,
  MapPin,
  Clock3,
} from "lucide-react";
import { useSettings } from "../context/SettingsContext";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { getSalonName, getSalonLogo } = useSettings();

  const footerLinks = [
    {
      title: "Company",
      items: ["About Us", "Our Experts", "Pricing", "Careers"],
    },
    {
      title: "Services",
      items: ["Hair Styling", "Facials", "Bridal Makeup", "Spa Therapy"],
    },
    {
      title: "Resources",
      items: ["FAQs", "Support", "Privacy Policy", "Terms"],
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
    <footer className="relative bg-black text-white overflow-hidden">
      {/* BACKGROUND */}
      <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle_at_top_left,#C59D5F_0%,transparent_30%),radial-gradient(circle_at_bottom_right,#C59D5F_0%,transparent_30%)]" />

      <div className="relative max-w-[1700px] mx-auto px-6 lg:px-10">
        {/* MAIN FOOTER */}
        <div className="pt-12 pb-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-16">
            {/* LEFT */}
            <div>
              {/* BRAND */}
              <Link to="/" className="flex items-center gap-5 group">
                {getSalonLogo() ? (
                  <div className="w-20 h-20 rounded-[28px] overflow-hidden border border-white/10">
                    <img
                      src={getSalonLogo()}
                      alt="logo"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-[28px] bg-[#C59D5F] flex items-center justify-center text-black text-3xl font-bold">
                    {getSalonName()?.charAt(0)}
                  </div>
                )}

                <div>
                  <h2 className="text-4xl font-bold">{getSalonName()}</h2>

                  <p className="text-[#C59D5F] tracking-[5px] uppercase text-xs mt-2">
                    Luxury Salon & Spa
                  </p>
                </div>
              </Link>

              <p className="text-gray-400 text-lg leading-relaxed mt-8 max-w-2xl">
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
                    className="bg-white/[0.03] border border-white/10 rounded-3xl p-5 hover:border-[#C59D5F]/40 transition-all duration-300"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#C59D5F]/10 text-[#C59D5F] flex items-center justify-center mb-4">
                      {item.icon}
                    </div>

                    <h4 className="font-semibold text-lg mb-1">{item.title}</h4>

                    <p className="text-gray-400 text-sm">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-10">
              {footerLinks.map((section, index) => (
                <div key={index}>
                  <h3 className="text-xl font-semibold mb-6 text-white">
                    {section.title}
                  </h3>

                  <ul className="space-y-4">
                    {section.items.map((item, i) => (
                      <li key={i}>
                        <Link
                          to="/"
                          className="text-gray-400 hover:text-[#C59D5F] transition-all duration-300 flex items-center gap-2 group"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C59D5F]/50 group-hover:bg-[#C59D5F]" />
                          {item}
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
