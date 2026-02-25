import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import UserDropdown from "./UserDropdown";
import { THEME } from "../config/theme";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const navigate = useNavigate();
  const mobileMenuRef = useRef(null);
  const dropdownTimeoutRef = useRef(null);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch (e) {
      return null;
    }
  });

  const navItems = [
    {
      name: "SHOP",
      path: "/shop",
      dropdown: [
        { name: "Book Services", path: "/booking" },
        { name: "Shop", path: "/shop" },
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
        { name: "Salon Services", path: "/services" },
      ],
    },
    {
      name: "LOOKBOOK",
      path: "/lookbook",
      dropdown: [
        { name: "Nail Art LookBook", path: "/lookbook/nailart" },
        { name: "Color Library", path: "/lookbook/color-library" },
      ],
    },
    {
      name: "GROUPS & EVENTS",
      path: "/groups-events",
      dropdown: [
        { name: "Group Packages", path: "/groups-events/group-packages" },
        { name: "Private Events", path: "/groups-events/private" },
        { name: "External Events", path: "/groups-events/external" },
      ],
    },
    {
      name: "ABOUT US",
      path: "/about",
      dropdown: [
        { name: "About Us", path: "/about" },
        { name: "Gallery", path: "/about/gallery" },
        { name: "Careers", path: "/about/careers" },
      ],
    },
    {
      name: "HELP",
      path: "/help",
    },
  ];

  const handleDesktopMouseEnter = (index) => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
    }
    setActiveDropdown(index);
  };

  const handleDesktopMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 500);
  };

  const openMobileMenu = () => {
    setIsMenuOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeMobileMenu = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
    document.body.style.overflow = "auto";
  };

  const toggleMobileDropdown = (index) => {
    setActiveDropdown(activeDropdown === index ? null : index);
  };

  const handleMobileNavigation = (path) => {
    closeMobileMenu();
    setTimeout(() => {
      navigate(path);
    }, 10);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        closeMobileMenu();
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = "auto";
      if (dropdownTimeoutRef.current) {
        clearTimeout(dropdownTimeoutRef.current);
      }
    };
  }, []);

  // Update user when auth changes elsewhere in the app
  useEffect(() => {
    const onUserChanged = () => {
      try {
        setUser(JSON.parse(localStorage.getItem("user")) || null);
      } catch (e) {
        setUser(null);
      }
    };

    window.addEventListener("userChanged", onUserChanged);
    return () => window.removeEventListener("userChanged", onUserChanged);
  }, []);

  return (
    <>
      <nav
        className="py-4 hidden lg:block"
        style={{ backgroundColor: THEME.BG_LIGHT }}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            {/* Left side - main navigation */}
            <ul className="flex space-x-8 flex-1 justify-center">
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
                        style={{ color: THEME.PRIMARY }}
                        className="text-[#3D3D3D] font-medium hover:text-[#C59D5F] transition-colors duration-300 flex items-center"
                      >
                        {item.name}
                        <svg
                          className={`w-4 h-4 ml-1 transition-transform duration-300 ${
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
                        <div
                          className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-lg py-2 z-50 border border-gray-200"
                          onMouseEnter={() => handleDesktopMouseEnter(index)}
                          onMouseLeave={handleDesktopMouseLeave}
                        >
                          {item.dropdown.map((dropdownItem, dropdownIndex) => (
                            <Link
                              key={dropdownIndex}
                              to={dropdownItem.path}
                              style={{ color: THEME.PRIMARY }}
                              className="block px-4 py-2 text-sm text-[#3D3D3D] transition-colors duration-200"
                              onMouseEnter={(e) =>
                                (e.target.style.color = THEME.PRIMARY)
                              }
                              onMouseLeave={(e) =>
                                (e.target.style.color = THEME.PRIMARY)
                              }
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
                      style={{ color: THEME.PRIMARY }}
                      className="text-[#3D3D3D] font-medium transition-colors duration-300"
                    >
                      {item.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            {/* Right side - admin avatar / user menu */}
            {/* <div className="ml-8">
              <UserDropdown user={user || { name: "Admin" }} />
            </div> */}
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav
        className="py-4 lg:hidden"
        style={{ backgroundColor: THEME.BG_LIGHT }}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <button
              onClick={openMobileMenu}
              style={{ color: THEME.PRIMARY }}
              className="text-[#3D3D3D] p-2 transition-all duration-300 hover:scale-110"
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

            {/* Right side - avatar for mobile */}
            <div className="flex items-center">
              <UserDropdown user={user || { name: "Admin" }} />
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
          isMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black transition-all duration-300 ${
            isMenuOpen ? "bg-opacity-50" : "bg-opacity-0"
          }`}
          onClick={closeMobileMenu}
        />

        <div
          ref={mobileMenuRef}
          className={`absolute top-0 left-0 h-full w-3/4 max-w-sm bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="p-6 h-full flex flex-col">
            <div className="flex justify-end items-center mb-8">
              <button
                onClick={closeMobileMenu}
                className="text-[#3D3D3D] p-2 hover:bg-gray-100 rounded-full transition-all duration-300 hover:scale-110"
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

            {/* Mobile menu content */}
            <div className="flex-1 overflow-y-auto">
              <ul className="space-y-1">
                {navItems.map((item, index) => (
                  <li
                    key={index}
                    className="border-b border-gray-100 last:border-b-0"
                  >
                    {item.dropdown ? (
                      <div className="py-2">
                        <button
                          onClick={() => toggleMobileDropdown(index)}
                          style={{ color: THEME.PRIMARY }}
                          className="flex justify-between items-center w-full text-left text-[#3D3D3D] text-lg font-medium py-3 px-2 rounded-lg transition-all duration-300"
                        >
                          <span>{item.name}</span>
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
                        </button>

                        <div
                          className={`transition-all duration-300 overflow-hidden ${
                            activeDropdown === index
                              ? "max-h-96 opacity-100"
                              : "max-h-0 opacity-0"
                          }`}
                        >
                          {activeDropdown === index && (
                            <div className="ml-4 mt-1 space-y-1">
                              {item.dropdown.map(
                                (dropdownItem, dropdownIndex) => (
                                  <button
                                    key={dropdownIndex}
                                    onClick={() =>
                                      handleMobileNavigation(dropdownItem.path)
                                    }
                                    style={{
                                      color: THEME.PRIMARY,
                                      borderLeftColor: THEME.BG_LIGHT,
                                    }}
                                    className="block w-full text-left py-2 px-4 text-[#3D3D3D] transition-all duration-300 border-l-2 rounded-r-lg transform"
                                  >
                                    {dropdownItem.name}
                                  </button>
                                ),
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleMobileNavigation(item.path)}
                        style={{ color: THEME.PRIMARY }}
                        className="block w-full text-left text-[#3D3D3D] text-lg font-medium py-3 px-2 rounded-lg transition-all duration-300"
                      >
                        {item.name}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-gray-200 mt-4">
              <div className="text-center text-sm text-gray-500">
                <p className="font-semibold">40+ SALONS GLOBALLY</p>
                <button
                  onClick={() => handleMobileNavigation("/find-salon")}
                  style={{ color: THEME.PRIMARY }}
                  className="font-medium hover:underline mt-2 transition-all duration-300 hover:scale-105"
                >
                  FIND YOUR SALON
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;
