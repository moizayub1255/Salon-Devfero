import React from "react";
import Layout from "../components/Layout";
import { Link } from "react-router-dom";
import { THEME } from "../config/theme";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Services = () => {
  const services = [
    {
      id: 1,
      title: "Signature Haircuts",
      description:
        "Expert precision cuts tailored to your face shape and personal style",
      price: "$45-$85",
      duration: "45-60 min",
      features: [
        "Consultation included",
        "Style advice",
        "Hot towel treatment",
        "Finishing products",
      ],
      image:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 2,
      title: "Premium Hair Coloring",
      description:
        "Professional coloring services using premium, ammonia-free products",
      price: "$75-$200",
      duration: "90-180 min",
      features: [
        "Color consultation",
        "Strand test",
        "Root touch-up",
        "Color protection treatment",
      ],
      image:
        "https://images.unsplash.com/photo-1562322140-8baeececf3df?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 3,
      title: "Beard Grooming",
      description:
        "Complete beard care including trimming, shaping, and conditioning",
      price: "$35-$60",
      duration: "30-45 min",
      features: [
        "Beard analysis",
        "Precision trimming",
        "Hot towel steam",
        "Beard oil application",
      ],
      image:
        "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 4,
      title: "Facial Treatments",
      description: "Revitalizing facials designed specifically for men's skin",
      price: "$65-$120",
      duration: "60-75 min",
      features: [
        "Skin analysis",
        "Deep cleansing",
        "Exfoliation",
        "Hydrating mask",
      ],
      image:
        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 5,
      title: "Traditional Shaves",
      description: "Classic straight razor shave with traditional techniques",
      price: "$40-$65",
      duration: "45 min",
      features: [
        "Pre-shave oil",
        "Hot lather",
        "Straight razor shave",
        "Post-shave balm",
      ],
      image:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 6,
      title: "Hair Treatments",
      description: "Specialized treatments for damaged, dry, or thinning hair",
      price: "$50-$95",
      duration: "30-60 min",
      features: [
        "Scalp analysis",
        "Custom treatment",
        "Deep conditioning",
        "Hair health advice",
      ],
      image:
        "https://images.unsplash.com/photo-1595475884562-073c30d45670?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    },
  ];

  const packages = [
    {
      name: "Essential Package",
      price: "$120",
      services: ["Signature Haircut", "Beard Trim", "Classic Shave"],
      description: "Perfect for maintaining your regular grooming routine",
    },
    {
      name: "Premium Package",
      price: "$220",
      services: [
        "Signature Haircut",
        "Hair Coloring",
        "Facial Treatment",
        "Beard Grooming",
      ],
      description: "Complete transformation with premium services",
    },
    {
      name: "Executive Package",
      price: "$180",
      services: [
        "Signature Haircut",
        "Traditional Shave",
        "Hair Treatment",
        "Hot Towel Service",
      ],
      description: "Ultimate relaxation and grooming experience",
    },
  ];

  return (
    <Layout>
      <section className="relative bg-gray-900 text-white py-20">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-70"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80)",
          }}
        ></div>
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Our Services</h1>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto">
            Premium grooming experiences tailored for the modern gentleman
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
            Expert Grooming Services
          </h2>
          <p className="text-gray-600 max-w-3xl mx-auto text-lg">
            At our salon, we combine traditional techniques with modern trends
            to deliver exceptional grooming experiences. Our master stylists are
            trained in the latest international methods to ensure you receive
            world-class service.
          </p>
        </div>
      </section>

      <section className="py-16" style={{ backgroundColor: THEME.BG_LIGHT }}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                <div
                  className="h-48 bg-cover bg-center"
                  style={{ backgroundImage: `url(${service.image})` }}
                ></div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-800">
                      {service.title}
                    </h3>
                    <span
                      className="font-bold text-lg"
                      style={{ color: THEME.PRIMARY }}
                    >
                      {service.price}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  <div className="flex items-center text-gray-500 mb-4">
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      style={{ color: THEME.PRIMARY }}
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{service.duration}</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {service.features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-center text-gray-600"
                      >
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="currentColor"
                          style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/booking"
                    className="w-full inline-block text-white py-3 rounded-lg font-semibold transition-colors duration-300 text-center"
                    style={{ backgroundColor: THEME.PRIMARY }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        THEME.PRIMARY_DARK)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = THEME.PRIMARY)
                    }
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Service Packages
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Curated packages combining our most popular services for the
              ultimate grooming experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <div
                key={index}
                className={`rounded-lg p-8 text-center transform transition-all duration-300 hover:scale-105 ${
                  index === 1
                    ? "text-white transform scale-105 shadow-2xl"
                    : "text-gray-800 shadow-lg"
                }`}
                style={{
                  backgroundColor: index === 1 ? THEME.PRIMARY : THEME.BG_LIGHT,
                  color: index === 1 ? "white" : "inherit",
                }}
              >
                <h3 className="text-2xl font-bold mb-4">{pkg.name}</h3>
                <div
                  className="text-4xl font-bold mb-6"
                  style={{ color: index === 1 ? "white" : THEME.PRIMARY }}
                >
                  {pkg.price}
                </div>
                <ul className="space-y-3 mb-6">
                  {pkg.services.map((service, idx) => (
                    <li key={idx} className="flex items-center justify-center">
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        style={{ color: index === 1 ? "white" : THEME.PRIMARY }}
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {service}
                    </li>
                  ))}
                </ul>
                <p className="text-sm mb-6 opacity-80">{pkg.description}</p>
                <Link
                  to="/booking"
                  className="w-full inline-block py-3 rounded-lg cursor-pointer font-semibold transition-colors duration-300 text-center"
                  style={{
                    backgroundColor: index === 1 ? THEME.PRIMARY : "#1f2937",
                    color: "white",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      index === 1 ? THEME.PRIMARY_DARK : "#0f172a")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      index === 1 ? THEME.PRIMARY : "#1f2937")
                  }
                >
                  Book Package
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-800 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready for Your Transformation?
          </h2>
          <p className="text-xl max-w-2xl mx-auto mb-8 opacity-90">
            Book your appointment today and experience world-class grooming
            services
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/booking"
              className="cursor-pointer text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300"
              style={{ backgroundColor: THEME.PRIMARY }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = THEME.PRIMARY_DARK)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = THEME.PRIMARY)
              }
            >
              Book Appointment
            </Link>
            <button className="bg-transparent cursor-pointer border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-gray-800 transition-colors duration-300">
              Contact Us
            </button>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-6">
                Why Choose Our Salon?
              </h2>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div
                    className="p-3 rounded-full mr-4"
                    style={{ backgroundColor: THEME.BG_LIGHT }}
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: THEME.PRIMARY }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-2">
                      Certified Professionals
                    </h3>
                    <p className="text-gray-600">
                      Our stylists are internationally trained and certified in
                      the latest techniques
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div
                    className="p-3 rounded-full mr-4"
                    style={{ backgroundColor: THEME.BG_LIGHT }}
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: THEME.PRIMARY }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-2">
                      Premium Products
                    </h3>
                    <p className="text-gray-600">
                      We use only the highest quality, professional-grade
                      products
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div
                    className="p-3 rounded-full mr-4"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT,
                    }}
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-2">
                      Flexible Scheduling
                    </h3>
                    <p className="text-gray-600">
                      Open 7 days a week with extended hours to fit your busy
                      schedule
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <div
                className="h-96 rounded-lg bg-cover bg-center shadow-lg"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1599351431202-1e0f0137899a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80)",
                }}
              ></div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Services;
