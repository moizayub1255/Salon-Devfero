import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import UserDropdown from "./UserDropdown";
import { useSettings } from "../context/SettingsContext";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const { getSalonName, getSalonLogo } = useSettings();

  useEffect(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));

      if (savedUser) {
        setUser(savedUser);
      }
    } catch (error) {
      console.error("Error loading user:", error);
    }

    const onUserChanged = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("user"));
        setUser(saved || null);
      } catch (e) {
        setUser(null);
      }
    };

    window.addEventListener("userChanged", onUserChanged);

    return () => window.removeEventListener("userChanged", onUserChanged);
  }, []);

  const navLinks = [
    {
      name: "Home",
      path: "/",
    },
    {
      name: "Booking",
      path: "/booking",
    },
    {
      name: "Shop",
      path: "/shop",
    },
    {
      name: "About",
      path: "/about",
    },
    {
      name: "Contact",
      path: "/contact",
    },
  ];

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-xl border-b"
      style={{
        backgroundColor: FRONTEND_COLORS.HEADER_BG,
        borderColor: FRONTEND_COLORS.HEADER_BORDER,
      }}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div
          className="flex items-center justify-between h-20"
          style={{ minHeight: "80px" }}
        >
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-3 group">
            {getSalonLogo() ? (
              <div
                className="w-12 h-12 rounded-2xl overflow-hidden border shadow-sm"
                style={{
                  borderColor: FRONTEND_COLORS.HEADER_BORDER,
                  backgroundColor: FRONTEND_COLORS.WHITE,
                }}
              >
                <img
                  src={getSalonLogo()}
                  alt="Salon Logo"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
            ) : (
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
                style={{ backgroundColor: FRONTEND_COLORS.HEADER_LOGO_BG }}
              >
                {getSalonName()?.charAt(0)}
              </div>
            )}

            <div className="flex flex-col leading-tight">
              <span
                className="text-2xl font-bold tracking-wide"
                style={{ color: FRONTEND_COLORS.HEADER_TEXT }}
              >
                {getSalonName()}
              </span>

              <span
                className="text-xs uppercase tracking-[3px]"
                style={{ color: FRONTEND_COLORS.GRAY_500 }}
              >
                Luxury Salon
              </span>
            </div>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className="relative font-medium transition-all duration-300"
                  style={{
                    color: isActive
                      ? FRONTEND_COLORS.NAV_ACTIVE
                      : FRONTEND_COLORS.NAV_TEXT,
                  }}
                >
                  {item.name}

                  {isActive && (
                    <span
                      className="absolute -bottom-2 left-0 w-full h-[2px] rounded-full"
                      style={{
                        backgroundColor: FRONTEND_COLORS.NAV_ACTIVE_UNDERLINE,
                      }}
                    ></span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-4">
            {/* CTA BUTTON */}
            <button
              onClick={() => navigate("/booking")}
              className="hidden md:flex items-center cursor-pointer gap-2 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: FRONTEND_COLORS.HEADER_BUTTON,
              }}
              onMouseEnter={(e) =>
                (e.target.style.backgroundColor =
                  FRONTEND_COLORS.HEADER_BUTTON_HOVER)
              }
              onMouseLeave={(e) =>
                (e.target.style.backgroundColor = FRONTEND_COLORS.HEADER_BUTTON)
              }
            >
              <span>Book Now</span>

              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>

            {/* USER */}
            {user ? (
              <UserDropdown user={user} />
            ) : (
              <button
                onClick={() => navigate("/signin")}
                className="w-11 h-11 rounded-full border cursor-pointer flex items-center justify-center transition-all duration-300"
                style={{
                  borderColor: FRONTEND_COLORS.BORDER_LIGHT,
                  color: FRONTEND_COLORS.HEADER_TEXT,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT;
                  e.currentTarget.style.color = FRONTEND_COLORS.WHITE;
                  e.currentTarget.style.borderColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = FRONTEND_COLORS.HEADER_TEXT;
                  e.currentTarget.style.borderColor =
                    FRONTEND_COLORS.BORDER_LIGHT;
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </button>
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              className="lg:hidden"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? (
                <svg
                  className="w-7 h-7"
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
              ) : (
                <svg
                  className="w-7 h-7"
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
              )}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-500 ${
            mobileMenu ? "max-h-96 opacity-100 py-4" : "max-h-0 opacity-0"
          }`}
        >
          <div
            className="flex flex-col gap-3 rounded-3xl p-4 shadow-xl border mb-4"
            style={{
              backgroundColor: FRONTEND_COLORS.WHITE,
              borderColor: FRONTEND_COLORS.BORDER_LIGHT,
            }}
          >
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenu(false)}
                  className="px-4 py-3 rounded-2xl font-medium transition-all duration-300"
                  style={{
                    backgroundColor: isActive
                      ? FRONTEND_COLORS.PRIMARY_ACCENT
                      : "transparent",
                    color: isActive
                      ? FRONTEND_COLORS.WHITE
                      : FRONTEND_COLORS.NAV_TEXT,
                  }}
                >
                  {item.name}
                </Link>
              );
            })}

            <button
              onClick={() => {
                navigate("/booking");
                setMobileMenu(false);
              }}
              className="text-white py-3 rounded-2xl font-semibold mt-2 transition-all"
              style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
              onMouseEnter={(e) =>
                (e.target.style.backgroundColor =
                  FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
              }
              onMouseLeave={(e) =>
                (e.target.style.backgroundColor =
                  FRONTEND_COLORS.PRIMARY_ACCENT)
              }
            >
              Book Appointment
            </button>

            {!user && (
              <button
                onClick={() => {
                  navigate("/signin");
                  setMobileMenu(false);
                }}
                className="py-3 rounded-2xl font-semibold mt-2 transition-all"
                style={{
                  backgroundColor: FRONTEND_COLORS.GRAY_200,
                  color: FRONTEND_COLORS.GRAY_700,
                }}
                onMouseEnter={(e) =>
                  (e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_300)
                }
                onMouseLeave={(e) =>
                  (e.target.style.backgroundColor = FRONTEND_COLORS.GRAY_200)
                }
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
