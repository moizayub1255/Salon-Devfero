import React, { useState } from "react";
import Layout from "../components/Layout";
import { Link } from "react-router-dom";
import { THEME } from "../config/theme";
import { FRONTEND_COLORS } from "../config/frontendColors";
import {
  Scissors,
  Droplet,
  Wind,
  Sparkles,
  Clock,
  Star,
  Check,
  ArrowRight,
  Zap,
} from "lucide-react";

const Services = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [hoveredCard, setHoveredCard] = useState(null);

  const serviceCategories = [
    { id: "all", label: "All Services", icon: <Zap size={18} /> },
    { id: "hair", label: "Hair", icon: <Scissors size={18} /> },
    { id: "color", label: "Coloring", icon: <Droplet size={18} /> },
    { id: "beard", label: "Beard", icon: <Wind size={18} /> },
    { id: "facials", label: "Facials", icon: <Sparkles size={18} /> },
  ];

  const services = [
    {
      id: 1,
      category: "hair",
      title: "Signature Haircuts",
      description: "Expert precision cuts tailored to your face shape",
      price: "$45-$85",
      duration: "45-60 min",
      features: ["Consultation", "Style advice", "Hot towel", "Products"],
      image:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <Scissors size={24} />,
    },
    {
      id: 2,
      category: "color",
      title: "Premium Hair Coloring",
      description: "Professional coloring with ammonia-free products",
      price: "$75-$200",
      duration: "90-180 min",
      features: ["Consultation", "Strand test", "Touch-up", "Protection"],
      image:
        "https://images.unsplash.com/photo-1562322140-8baeececf3df?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <Droplet size={24} />,
    },
    {
      id: 3,
      category: "beard",
      title: "Beard Grooming",
      description: "Complete beard care with precision trimming",
      price: "$35-$60",
      duration: "30-45 min",
      features: ["Beard analysis", "Trimming", "Steam", "Oil treatment"],
      image:
        "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <Wind size={24} />,
    },
    {
      id: 4,
      category: "facials",
      title: "Facial Treatments",
      description: "Revitalizing facials for men's skin",
      price: "$65-$120",
      duration: "60-75 min",
      features: ["Analysis", "Cleansing", "Exfoliation", "Hydrating mask"],
      image:
        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <Sparkles size={24} />,
    },
    {
      id: 5,
      category: "hair",
      title: "Traditional Shaves",
      description: "Classic straight razor shave experience",
      price: "$40-$65",
      duration: "45 min",
      features: ["Pre-shave oil", "Hot lather", "Razor shave", "Balm"],
      image:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <Scissors size={24} />,
    },
    {
      id: 6,
      category: "hair",
      title: "Hair Treatments",
      description: "Specialized treatments for hair health",
      price: "$50-$95",
      duration: "30-60 min",
      features: [
        "Scalp analysis",
        "Custom treatment",
        "Conditioning",
        "Advice",
      ],
      image:
        "https://images.unsplash.com/photo-1595475884562-073c30d45670?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <Sparkles size={24} />,
    },
  ];

  const filteredServices =
    activeCategory === "all"
      ? services
      : services.filter((s) => s.category === activeCategory);

  const packages = [
    {
      id: 1,
      name: "Essential Package",
      price: "$120",
      priceDetail: "Perfect start",
      services: ["Signature Haircut", "Beard Trim", "Classic Shave"],
      description: "Ideal for regular grooming maintenance",
      badge: "Popular",
      featured: false,
    },
    {
      id: 2,
      name: "Premium Package",
      price: "$220",
      priceDetail: "Full experience",
      services: [
        "Haircut",
        "Hair Coloring",
        "Facial Treatment",
        "Beard Grooming",
      ],
      description: "Complete transformation package",
      badge: "Best Value",
      featured: true,
    },
    {
      id: 3,
      name: "Executive Package",
      price: "$180",
      priceDetail: "Ultimate relaxation",
      services: [
        "Haircut",
        "Traditional Shave",
        "Hair Treatment",
        "Spa Service",
      ],
      description: "Premium relaxation experience",
      badge: "Luxury",
      featured: false,
    },
  ];

  return (
    <Layout>
      {/* ═══════════════════════════════════════════════════════════ */}
      {/* MODERN HERO SECTION */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <section
        className="relative pt-32 pb-20 md:pt-40 md:pb-32 text-white overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${FRONTEND_COLORS.GRAY_900} 0%, ${FRONTEND_COLORS.GRAY_800} 100%)`,
        }}
      >
        {/* Animated gradient overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `linear-gradient(45deg, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, transparent 100%)`,
          }}
        ></div>

        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-block mb-6">
            <span
              className="px-4 py-2 rounded-full text-sm font-semibold"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}20`,
                color: FRONTEND_COLORS.PRIMARY_ACCENT,
                border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}40`,
              }}
            >
              Premium Grooming Experience
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Elevate Your
            <br />
            <span style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}>
              Grooming Ritual
            </span>
          </h1>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto opacity-90 mb-8">
            Discover our curated collection of premium services designed for the
            modern gentleman
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg font-semibold transition-all duration-300 text-white"
            style={{
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor =
                FRONTEND_COLORS.PRIMARY_ACCENT;
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            Book Your First Service <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* SERVICE CATEGORIES (FILTERS) */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <section
        className="py-12"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-3">
            {serviceCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className="px-6 py-3 rounded-full font-semibold transition-all duration-300 flex items-center gap-2"
                style={{
                  backgroundColor:
                    activeCategory === cat.id
                      ? FRONTEND_COLORS.PRIMARY_ACCENT
                      : FRONTEND_COLORS.GRAY_100,
                  color:
                    activeCategory === cat.id
                      ? FRONTEND_COLORS.WHITE
                      : FRONTEND_COLORS.GRAY_700,
                  border:
                    activeCategory === cat.id
                      ? `2px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}`
                      : `2px solid ${FRONTEND_COLORS.GRAY_200}`,
                }}
                onMouseEnter={(e) => {
                  if (activeCategory !== cat.id) {
                    e.currentTarget.style.backgroundColor =
                      FRONTEND_COLORS.GRAY_200;
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeCategory !== cat.id) {
                    e.currentTarget.style.backgroundColor =
                      FRONTEND_COLORS.GRAY_100;
                  }
                }}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* SERVICES GRID */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <section
        className="py-20"
        style={{ backgroundColor: `${FRONTEND_COLORS.GRAY_50}` }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                onMouseEnter={() => setHoveredCard(service.id)}
                onMouseLeave={() => setHoveredCard(null)}
                className="group rounded-2xl overflow-hidden transition-all duration-300"
                style={{
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  boxShadow:
                    hoveredCard === service.id
                      ? `0 20px 40px ${FRONTEND_COLORS.SHADOW_LG}`
                      : `0 10px 20px ${FRONTEND_COLORS.SHADOW_MD}`,
                  transform:
                    hoveredCard === service.id
                      ? "translateY(-8px)"
                      : "translateY(0)",
                }}
              >
                {/* Image Container */}
                <div className="relative h-56 overflow-hidden">
                  <div
                    className="h-full w-full bg-cover bg-center transition-transform duration-300"
                    style={{
                      backgroundImage: `url(${service.image})`,
                      transform:
                        hoveredCard === service.id ? "scale(1.1)" : "scale(1)",
                    }}
                  ></div>
                  <div
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      backgroundColor:
                        hoveredCard === service.id
                          ? `${FRONTEND_COLORS.BLACK}40`
                          : "transparent",
                    }}
                  ></div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="p-3 rounded-xl transition-all duration-300"
                      style={{
                        backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}15`,
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    >
                      {service.icon}
                    </div>
                    <span
                      className="text-sm font-semibold px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}10`,
                        color: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    >
                      {
                        serviceCategories.find((c) => c.id === service.category)
                          ?.label
                      }
                    </span>
                  </div>

                  <h3
                    className="text-2xl font-bold mb-2 transition-colors duration-300"
                    style={{ color: FRONTEND_COLORS.GRAY_900 }}
                  >
                    {service.title}
                  </h3>
                  <p
                    className="mb-4"
                    style={{ color: FRONTEND_COLORS.GRAY_600 }}
                  >
                    {service.description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2 mb-6">
                    {service.features.slice(0, 3).map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2"
                        style={{ color: FRONTEND_COLORS.GRAY_600 }}
                      >
                        <Check
                          size={16}
                          style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* Price & Duration */}
                  <div
                    className="flex justify-between items-center mb-6 pb-6 border-b"
                    style={{ borderColor: FRONTEND_COLORS.GRAY_200 }}
                  >
                    <div>
                      <p
                        style={{
                          color: FRONTEND_COLORS.GRAY_600,
                          fontSize: "12px",
                        }}
                      >
                        Starting from
                      </p>
                      <p
                        className="text-2xl font-bold"
                        style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                      >
                        {service.price}
                      </p>
                    </div>
                    <div className="text-right">
                      <Clock
                        size={18}
                        style={{
                          color: FRONTEND_COLORS.PRIMARY_ACCENT,
                          marginBottom: "4px",
                        }}
                      />
                      <p
                        style={{
                          color: FRONTEND_COLORS.GRAY_600,
                          fontSize: "12px",
                        }}
                      >
                        {service.duration}
                      </p>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <Link
                    to="/booking"
                    className="w-full py-3 rounded-lg font-semibold transition-all duration-300 text-center flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      color: FRONTEND_COLORS.WHITE,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        FRONTEND_COLORS.PRIMARY_ACCENT;
                    }}
                  >
                    Book Now <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* PREMIUM PACKAGES SECTION */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <section
        className="py-20"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ color: FRONTEND_COLORS.GRAY_900 }}
            >
              Curated Service Packages
            </h2>
            <p
              className="text-xl max-w-2xl mx-auto"
              style={{ color: FRONTEND_COLORS.GRAY_600 }}
            >
              Handpicked combinations designed to transform your grooming
              routine
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, idx) => (
              <div
                key={pkg.id}
                className="relative rounded-2xl overflow-hidden transition-all duration-300"
                style={{
                  backgroundColor: pkg.featured
                    ? FRONTEND_COLORS.PRIMARY_ACCENT
                    : FRONTEND_COLORS.GRAY_50,
                  transform: pkg.featured ? "scale(1.05)" : "scale(1)",
                  boxShadow: pkg.featured
                    ? `0 25px 50px ${FRONTEND_COLORS.SHADOW_XL}`
                    : `0 10px 20px ${FRONTEND_COLORS.SHADOW_MD}`,
                }}
                onMouseEnter={(e) => {
                  if (!pkg.featured) {
                    e.currentTarget.style.transform = "translateY(-8px)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!pkg.featured) {
                    e.currentTarget.style.transform = "translateY(0)";
                  }
                }}
              >
                {/* Badge */}
                {pkg.badge && (
                  <div
                    className="absolute top-6 right-6 px-4 py-2 rounded-full text-sm font-bold"
                    style={{
                      backgroundColor: pkg.featured
                        ? `${FRONTEND_COLORS.WHITE}30`
                        : FRONTEND_COLORS.PRIMARY_ACCENT,
                      color: pkg.featured
                        ? FRONTEND_COLORS.WHITE
                        : FRONTEND_COLORS.WHITE,
                    }}
                  >
                    {pkg.badge}
                  </div>
                )}

                <div className="p-8">
                  {/* Header */}
                  <h3
                    className="text-2xl font-bold mb-2"
                    style={{
                      color: pkg.featured
                        ? FRONTEND_COLORS.WHITE
                        : FRONTEND_COLORS.GRAY_900,
                    }}
                  >
                    {pkg.name}
                  </h3>
                  <p
                    className="mb-6 text-sm"
                    style={{
                      color: pkg.featured
                        ? `${FRONTEND_COLORS.WHITE}90`
                        : FRONTEND_COLORS.GRAY_600,
                    }}
                  >
                    {pkg.priceDetail}
                  </p>

                  {/* Price */}
                  <div className="mb-8">
                    <span
                      className="text-5xl font-bold"
                      style={{
                        color: pkg.featured
                          ? FRONTEND_COLORS.WHITE
                          : FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    >
                      {pkg.price}
                    </span>
                    <p
                      className="text-sm"
                      style={{
                        color: pkg.featured
                          ? `${FRONTEND_COLORS.WHITE}70`
                          : FRONTEND_COLORS.GRAY_600,
                      }}
                    >
                      one-time investment
                    </p>
                  </div>

                  {/* Divider */}
                  <div
                    className="mb-8"
                    style={{
                      borderTop: `2px solid ${pkg.featured ? `${FRONTEND_COLORS.WHITE}20` : FRONTEND_COLORS.GRAY_200}`,
                    }}
                  ></div>

                  {/* Services List */}
                  <ul className="space-y-4 mb-8">
                    {pkg.services.map((service, sIdx) => (
                      <li
                        key={sIdx}
                        className="flex items-center gap-3"
                        style={{
                          color: pkg.featured
                            ? `${FRONTEND_COLORS.WHITE}90`
                            : FRONTEND_COLORS.GRAY_700,
                        }}
                      >
                        <Check
                          size={20}
                          style={{
                            color: pkg.featured
                              ? FRONTEND_COLORS.WHITE
                              : FRONTEND_COLORS.PRIMARY_ACCENT,
                          }}
                        />
                        {service}
                      </li>
                    ))}
                  </ul>

                  {/* Description */}
                  <p
                    className="text-sm mb-8 italic"
                    style={{
                      color: pkg.featured
                        ? `${FRONTEND_COLORS.WHITE}70`
                        : FRONTEND_COLORS.GRAY_600,
                    }}
                  >
                    "{pkg.description}"
                  </p>

                  {/* CTA Button */}
                  <Link
                    to="/booking"
                    className="w-full p-4 rounded-xl font-semibold transition-all duration-300 text-center"
                    style={{
                      backgroundColor: pkg.featured
                        ? FRONTEND_COLORS.WHITE
                        : FRONTEND_COLORS.PRIMARY_ACCENT,
                      color: pkg.featured
                        ? FRONTEND_COLORS.PRIMARY_ACCENT
                        : FRONTEND_COLORS.WHITE,
                    }}
                    onMouseEnter={(e) => {
                      if (pkg.featured) {
                        e.currentTarget.style.backgroundColor = `${FRONTEND_COLORS.WHITE}90`;
                      } else {
                        e.currentTarget.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (pkg.featured) {
                        e.currentTarget.style.backgroundColor =
                          FRONTEND_COLORS.WHITE;
                      } else {
                        e.currentTarget.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT;
                      }
                    }}
                  >
                    Reserve Package
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* WHY CHOOSE US - FEATURES SECTION */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <section
        className="py-20"
        style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ color: FRONTEND_COLORS.GRAY_900 }}
            >
              Why Salon Devfero?
            </h2>
            <p
              className="text-lg max-w-2xl mx-auto"
              style={{ color: FRONTEND_COLORS.GRAY_600 }}
            >
              Excellence is not just a service; it's our commitment to you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Star size={32} />,
                title: "Expert Stylists",
                desc: "Internationally trained & certified professionals",
              },
              {
                icon: <Zap size={32} />,
                title: "Premium Quality",
                desc: "Only premium, professional-grade products",
              },
              {
                icon: <Clock size={32} />,
                title: "Flexible Hours",
                desc: "Open 7 days with extended availability",
              },
              {
                icon: <Sparkles size={32} />,
                title: "Luxury Experience",
                desc: "World-class amenities & comfort",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="text-center p-8 rounded-xl transition-all duration-300"
                style={{
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  boxShadow: `0 5px 15px ${FRONTEND_COLORS.SHADOW_SM}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)";
                  e.currentTarget.style.boxShadow = `0 15px 35px ${FRONTEND_COLORS.SHADOW_MD}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = `0 5px 15px ${FRONTEND_COLORS.SHADOW_SM}`;
                }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{
                    backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}15`,
                    color: FRONTEND_COLORS.PRIMARY_ACCENT,
                  }}
                >
                  {feature.icon}
                </div>
                <h3
                  className="text-xl font-bold mb-2"
                  style={{ color: FRONTEND_COLORS.GRAY_900 }}
                >
                  {feature.title}
                </h3>
                <p style={{ color: FRONTEND_COLORS.GRAY_600 }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* ═══════════════════════════════════════════════════════════ */}
      {/* FINAL CTA SECTION */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <section
        className="py-20 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${FRONTEND_COLORS.GRAY_900} 0%, ${FRONTEND_COLORS.GRAY_800} 100%)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C59D5F'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>

        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white leading-tight">
            Ready to Transform <br />
            <span style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}>
              Your Grooming Ritual?
            </span>
          </h2>

          <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto opacity-90 text-white">
            Join hundreds of satisfied clients who've experienced the Salon
            Devfero difference
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 px-10 py-4 rounded-lg font-semibold transition-all duration-300 text-white"
              style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  FRONTEND_COLORS.PRIMARY_ACCENT;
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              Book Your Service <ArrowRight size={20} />
            </Link>

            <button
              className="px-10 py-4 rounded-lg font-semibold transition-all duration-300"
              style={{
                backgroundColor: "transparent",
                border: `2px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}`,
                color: FRONTEND_COLORS.PRIMARY_ACCENT,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `${FRONTEND_COLORS.PRIMARY_ACCENT}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              Contact Us
            </button>
          </div>

          <p
            className="mt-8 text-sm opacity-70 text-white"
            style={{ color: `${FRONTEND_COLORS.WHITE}70` }}
          >
            💬 Questions? Our team is available 24/7 to help
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default Services;
