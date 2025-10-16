import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownTimeoutRef = useRef(null);

  const navItems = [
    {
      name: "SHOP",
      path: "/shop",
      dropdown: [
        { name: "Hair Care", path: "/shop/hair-care" },
        { name: "Skin Care", path: "/shop/skin-care" },
        { name: "Styling Tools", path: "/shop/styling-tools" },
        { name: "Accessories", path: "/shop/accessories" },
        { name: "Gift Sets", path: "/shop/gift-sets" },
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
        { name: "Book Appointment", path: "/find-salon/book-appointment" },
        { name: "Salon Services", path: "/find-salon/services" },
      ],
    },
    {
      name: "LOOKBOOK",
      path: "/lookbook",
      dropdown: [
        { name: "Latest Trends", path: "/lookbook/trends" },
        { name: "Seasonal Styles", path: "/lookbook/seasonal" },
        { name: "Celebrity Looks", path: "/lookbook/celebrity" },
        { name: "Tutorials", path: "/lookbook/tutorials" },
      ],
    },
    {
      name: "GROUPS & EVENTS",
      path: "/groups-events",
      dropdown: [
        { name: "Private Events", path: "/groups-events/private" },
        { name: "Corporate Bookings", path: "/groups-events/corporate" },
        { name: "Bridal Parties", path: "/groups-events/bridal" },
        { name: "Special Occasions", path: "/groups-events/special" },
      ],
    },
    {
      name: "ABOUT US",
      path: "/about",
      dropdown: [
        { name: "Our Story", path: "/about/story" },
        { name: "Our Team", path: "/about/team" },
        { name: "Careers", path: "/about/careers" },
        { name: "Press", path: "/about/press" },
      ],
    },
    {
      name: "HELP",
      path: "/help",
      dropdown: [
        { name: "FAQ", path: "/help/faq" },
        { name: "Contact Us", path: "/help/contact" },
        { name: "Support", path: "/help/support" },
        { name: "Shipping Info", path: "/help/shipping" },
      ],
    },
  ];

  const handleMouseEnter = (index) => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
    }
    setActiveDropdown(index);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 300);
  };

  const handleDropdownClick = (index) => {
    setActiveDropdown(activeDropdown === index ? null : index);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (dropdownTimeoutRef.current) {
        clearTimeout(dropdownTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <nav className="bg-[#F7E9E3] py-4 relative dropdown-container">
        <div className="container mx-auto px-4">
          <ul className="hidden lg:flex justify-center space-x-8 relative">
            {navItems.map((item, index) => (
              <li
                key={index}
                className="relative"
                onMouseEnter={() => handleMouseEnter(index)}
                onMouseLeave={handleMouseLeave}
              >
                {item.dropdown ? (
                  <div className="relative">
                    <button className="text-[#3D3D3D] font-medium hover:text-[#C59D5F] transition-colors flex items-center">
                      {item.name}
                      <svg
                        className={`w-4 h-4 ml-1 transition-transform ${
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
                    </button>

                    {activeDropdown === index && (
                      <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-lg py-2 z-50 border border-gray-200">
                        {item.dropdown.map((dropdownItem, dropdownIndex) => (
                          <Link
                            key={dropdownIndex}
                            to={dropdownItem.path}
                            className="block px-4 py-2 text-sm text-[#3D3D3D] hover:bg-[#F7E9E3] hover:text-[#C59D5F] transition-colors"
                            onClick={() => setActiveDropdown(null)}
                          >
                            {dropdownItem.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.path}
                    className="text-[#3D3D3D] font-medium hover:text-[#C59D5F] transition-colors"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="text-[#3D3D3D] p-2 transition-transform hover:scale-110"
            >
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
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ease-in-out ${
          isMenuOpen
            ? "bg-black bg-opacity-50 pointer-events-auto"
            : "bg-transparent pointer-events-none"
        }`}
        onClick={closeMenu}
      >
        <div
          className={`fixed top-0 left-0 h-full w-3/4 max-w-sm bg-white transform transition-transform duration-300 ease-in-out ${
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 h-full flex flex-col overflow-y-auto">
            <div className="flex justify-end mb-8">
              <button
                onClick={closeMenu}
                className="text-[#3D3D3D] p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <ul className="space-y-2 flex-1">
              {navItems.map((item, index) => (
                <li
                  key={index}
                  className="border-b border-gray-100 last:border-b-0"
                >
                  {item.dropdown ? (
                    <div className="py-2">
                      <button
                        onClick={() => handleDropdownClick(index)}
                        className="flex justify-between items-center w-full text-left text-[#3D3D3D] text-lg font-medium hover:text-[#C59D5F] transition-colors py-3 px-2 rounded-lg"
                      >
                        {item.name}
                        <svg
                          className={`w-4 h-4 transition-transform ${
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
                      </button>

                      {activeDropdown === index && (
                        <div className="ml-4 mt-2 space-y-1">
                          {item.dropdown.map((dropdownItem, dropdownIndex) => (
                            <Link
                              key={dropdownIndex}
                              to={dropdownItem.path}
                              className="block py-2 px-4 text-[#3D3D3D] hover:text-[#C59D5F] transition-colors border-l-2 border-[#F7E9E3] hover:border-[#C59D5F]"
                              onClick={closeMenu}
                            >
                              {dropdownItem.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path}
                      className="block text-[#3D3D3D] text-lg font-medium hover:text-[#C59D5F] transition-colors py-3 px-2 rounded-lg hover:bg-[#F7E9E3]"
                      onClick={closeMenu}
                    >
                      {item.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <div className="pt-8 border-t border-gray-200 mt-4">
              <div className="text-center text-sm text-gray-500">
                <p className="font-semibold">40+ SALONS GLOBALLY</p>
                <Link
                  to="/find-salon"
                  className="text-[#C59D5F] font-medium hover:underline mt-2 inline-block"
                  onClick={closeMenu}
                >
                  FIND YOUR SALON
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <style jsx global>{`
          body {
            overflow: hidden;
          }
        `}</style>
      )}
    </>
  );
};

export default Navigation;
