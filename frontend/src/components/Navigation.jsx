import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);

  const navItems = [
    {
      name: "SERVICES",
      path: "/services",
    },
    {
      name: "SHOP",
      path: "/shop",
      dropdown: [
        { name: "Book Services", path: "/booking" },
        { name: "Shop Products", path: "/shop" },
        { name: "Gift Cards", path: "/gift-cards" },
      ],
    },
    // {
    //   name: "FIND A SALON",
    //   path: "/find-salon",
    //   dropdown: [
    //     { name: "Salons Near Me", path: "/find-salon/near-me" },
    //     { name: "All Locations", path: "/find-salon/all-locations" },
    //     { name: "Book Appointment", path: "/booking" },
    //   ],
    // },
    // {
    //   name: "LOOKBOOK",
    //   path: "/lookbook",
    //   dropdown: [
    //     { name: "Hair Styles", path: "/lookbook/hair" },
    //     { name: "Nail Art", path: "/lookbook/nails" },
    //     { name: "Color Library", path: "/lookbook/colors" },
    //   ],
    // },
    {
      name: "GROUPS & EVENTS",
      path: "/groups-events",
      dropdown: [
        { name: "Group Packages", path: "/groups-events/packages" },
        { name: "Private Events", path: "/groups-events/private" },
      ],
    },
    {
      name: "ABOUT US",
      path: "/about",
      dropdown: [
        { name: "Our Story", path: "/about" },
        { name: "Gallery", path: "/about/gallery" },
        { name: "Careers", path: "/about/careers" },
      ],
    },
    {
      name: "HELP",
      path: "/help",
    },
    {
      name: "CONTACT",
      path: "/contact",
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDesktopMouseEnter = (index) => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
    }

    setActiveDropdown(index);
  };

  const handleDesktopMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 300);
  };

  const dropdownTimeoutRef = useRef(null);
  const [activeDropdown, setActiveDropdown] = useState(null);

  return (
    <>
      {/* Desktop Navbar */}
      <nav
        className="hidden lg:block fixed top-20 left-0 w-full h-13 z-39 transition-all duration-500 backdrop-blur-xl"
        style={{
          backgroundColor: `${FRONTEND_COLORS.FOOTER_BG}e6`,
          borderBottomColor: `${FRONTEND_COLORS.WHITE}1a`,
          borderBottomWidth: "1px",
        }}
      >
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-center items-center h-[50px]">
            <ul className="flex items-center gap-12">
              {navItems.map((item, index) => (
                <li
                  key={index}
                  className="relative"
                  onMouseEnter={() => handleDesktopMouseEnter(index)}
                  onMouseLeave={handleDesktopMouseLeave}
                >
                  {item.dropdown ? (
                    <div className="relative">
                      <button
                        className="group flex items-center gap-1 uppercase tracking-[2px] text-[14px] font-medium transition-all duration-300"
                        style={{
                          color: FRONTEND_COLORS.FOOTER_TEXT,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color =
                            FRONTEND_COLORS.PRIMARY_ACCENT;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color =
                            FRONTEND_COLORS.FOOTER_TEXT;
                        }}
                      >
                        {item.name}

                        <svg
                          className={`w-4 h-4 transition-transform duration-300 ${
                            activeDropdown === index ? "rotate-180" : ""
                          }`}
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

                        <span
                          className="absolute -bottom-2 left-0 h-[2px] transition-all duration-300"
                          style={{
                            width: 0,
                            backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.width = "100%")
                          }
                        ></span>
                      </button>

                      {/* Dropdown */}
                      {activeDropdown === index && (
                        <div
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-6 w-64 rounded-2xl overflow-hidden shadow-2xl border"
                          style={{
                            backgroundColor: `${FRONTEND_COLORS.WHITE}f2`,
                            borderColor: `${FRONTEND_COLORS.WHITE}33`,
                          }}
                          onMouseEnter={() => handleDesktopMouseEnter(index)}
                          onMouseLeave={handleDesktopMouseLeave}
                        >
                          <div className="py-3">
                            {item.dropdown.map(
                              (dropdownItem, dropdownIndex) => (
                                <Link
                                  key={dropdownIndex}
                                  to={dropdownItem.path}
                                  className="block px-6 py-3 text-[14px] transition-all duration-300"
                                  style={{
                                    color: FRONTEND_COLORS.HEADER_TEXT,
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = `${FRONTEND_COLORS.PRIMARY_ACCENT}1a`;
                                    e.currentTarget.style.color =
                                      FRONTEND_COLORS.PRIMARY_ACCENT;
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor =
                                      "transparent";
                                    e.currentTarget.style.color =
                                      FRONTEND_COLORS.HEADER_TEXT;
                                  }}
                                >
                                  {dropdownItem.name}
                                </Link>
                              ),
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path}
                      className="group relative uppercase tracking-[2px] text-[14px] font-medium transition-all duration-300"
                      style={{
                        color: FRONTEND_COLORS.FOOTER_TEXT,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color =
                          FRONTEND_COLORS.PRIMARY_ACCENT;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color =
                          FRONTEND_COLORS.FOOTER_TEXT;
                      }}
                    >
                      {item.name}

                      <span
                        className="absolute -bottom-2 left-0 h-[2px] transition-all duration-300"
                        style={{
                          width: 0,
                          backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.width = "100%")
                        }
                      ></span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      {/* Mobile Navbar - Hidden, Header handles mobile */}
      <nav className="hidden">
        {/* Removed - Header now handles mobile navbar */}
      </nav>
    </>
  );
};

export default Navigation;
