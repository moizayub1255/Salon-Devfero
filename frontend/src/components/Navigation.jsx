import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);

  const navItems = [
    {
      name: "SHOP",
      path: "/shop",
      dropdown: [
        { name: "Book Services", path: "/booking" },
        { name: "Shop Products", path: "/shop" },
        { name: "Gift Cards", path: "/shop/gift-cards" },
      ],
    },
    {
      name: "SERVICES",
      path: "/services",
    },
    {
      name: "FIND A SALON",
      path: "/find-salon",
      dropdown: [
        { name: "Salons Near Me", path: "/find-salon/near-me" },
        { name: "All Locations", path: "/find-salon/all-locations" },
        { name: "Book Appointment", path: "/booking" },
      ],
    },
    {
      name: "LOOKBOOK",
      path: "/lookbook",
      dropdown: [
        { name: "Hair Styles", path: "/lookbook/hair" },
        { name: "Nail Art", path: "/lookbook/nails" },
        { name: "Color Library", path: "/lookbook/colors" },
      ],
    },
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
        className={`hidden lg:block fixed top-20 left-0 w-full h-13 z-40 transition-all duration-500 bg-black/90 backdrop-blur-xl border-b border-white/10`}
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
                      <button className="group flex items-center gap-1 text-white uppercase tracking-[2px] text-[14px] font-medium hover:text-[#C59D5F] transition-all duration-300">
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

                        <span className="absolute -bottom-2 left-0 w-0 h-[2px] bg-[#C59D5F] transition-all duration-300 group-hover:w-full"></span>
                      </button>

                      {/* Dropdown */}
                      {activeDropdown === index && (
                        <div
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-6 w-64 bg-white/95 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-2xl border border-white/20"
                          onMouseEnter={() => handleDesktopMouseEnter(index)}
                          onMouseLeave={handleDesktopMouseLeave}
                        >
                          <div className="py-3">
                            {item.dropdown.map(
                              (dropdownItem, dropdownIndex) => (
                                <Link
                                  key={dropdownIndex}
                                  to={dropdownItem.path}
                                  className="block px-6 py-3 text-[14px] text-[#222] hover:bg-[#C59D5F]/10 hover:text-[#C59D5F] transition-all duration-300"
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
                      className="group relative text-white uppercase tracking-[2px] text-[14px] font-medium hover:text-[#C59D5F] transition-all duration-300"
                    >
                      {item.name}

                      <span className="absolute -bottom-2 left-0 w-0 h-[2px] bg-[#C59D5F] transition-all duration-300 group-hover:w-full"></span>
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
