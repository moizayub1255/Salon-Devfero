import React from "react";
import { FRONTEND_COLORS } from "../../config/frontendColors";

const SafeHandsSection = () => {
  const features = [
    {
      title: "Sterilized Equipment",
      description: "All tools undergo rigorous sterilization after every use",
    },
    {
      title: "Expert Technicians",
      description: "Highly trained professionals with years of experience",
    },
    {
      title: "Premium Products",
      description: "Only the finest, non-toxic products for your nails",
    },
    {
      title: "Hygiene First",
      description: "Disposable liners and single-use files for your safety",
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-center">
          {/* Image Section */}
          <div className="order-2 lg:order-1">
            <div className="relative">
              <div
                style={{
                  backgroundColor: "#F5EDE6",
                  borderRadius: "16px",
                  overflow: "hidden",
                }}
              >
                <div className="w-full aspect-square">
                  <img
                    src="/founder.jpg"
                    alt="Juanita Huber-Millet, Founder of Townhouse"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="order-1 lg:order-2">
            <div className="lg:pr-8">
              {/* Label */}
              <div style={{ marginBottom: "24px" }}>
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: FRONTEND_COLORS.PRIMARY_ACCENT,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  Our Promise
                </span>
              </div>

              {/* Headings */}
              <div style={{ marginBottom: "24px" }}>
                <h2
                  style={{
                    fontSize: "clamp(28px, 5vw, 40px)",
                    fontWeight: 300,
                    color: FRONTEND_COLORS.GRAY_600,
                    marginBottom: "8px",
                  }}
                >
                  You're in{" "}
                  <span
                    style={{
                      fontSize: "clamp(28px, 5vw, 40px)",
                      fontWeight: 700,
                      color: FRONTEND_COLORS.PRIMARY_ACCENT,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    Safe Hands
                  </span>
                </h2>
              </div>

              {/* Divider */}
              <div
                style={{
                  width: "64px",
                  height: "1px",
                  backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                  marginBottom: "32px",
                }}
              ></div>

              {/* Description */}
              <div className="space-y-5 text-gray-600 leading-relaxed mb-10">
                <p>
                  Our Founder{" "}
                  <span className="font-semibold text-gray-800">
                    Juanita Huber-Millet
                  </span>{" "}
                  launched Townhouse with one goal: to elevate the nail salon
                  experience.
                </p>
                <p>
                  We've shaped and perfected every aspect from start to finish,
                  so you can trust that our treatments will be flawless every
                  time.
                </p>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    style={{
                      borderLeft: `2px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}`,
                      paddingLeft: "16px",
                    }}
                  >
                    <h4 className="font-semibold text-gray-800 mb-1">
                      {feature.title}
                    </h4>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Quote */}
              <div className="pt-6 border-t border-gray-100">
                <p className="text-gray-500 italic text-lg leading-relaxed">
                  "Your safety and satisfaction are not just our standards —
                  they are our promise."
                </p>
                <div className="mt-3">
                  <span className="text-sm font-medium text-gray-800">
                    Juanita Huber-Millet
                  </span>
                  <span className="text-sm text-gray-400 mx-2">—</span>
                  <span className="text-sm text-gray-400">Founder</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SafeHandsSection;
