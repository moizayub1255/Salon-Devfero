import React from "react";
import { FRONTEND_COLORS } from "../../../config/frontendColors";
import { FaInstagram, FaExternalLinkAlt } from "react-icons/fa";

const mediaData = [
  {
    type: "image",
    src: "/groups/group1.jpg",
    link: "https://instagram.com/p/post1",
  },
  {
    type: "image",
    src: "/groups/group2.jpg",
    link: "https://instagram.com/p/post2",
  },
  {
    type: "image",
    src: "/groups/group3.jpg",
    link: "https://instagram.com/p/post2",
  },
];

const GroupUs = () => {
  return (
    <div
      className="w-full py-20 px-6"
      style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT_BG }}
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-16">
          <h2
            className="text-5xl font-bold mb-4"
            style={{ color: FRONTEND_COLORS.GRAY_900 }}
          >
            Join Our Community
          </h2>
          <p
            className="text-xl mb-6"
            style={{ color: FRONTEND_COLORS.GRAY_600 }}
          >
            Follow us on social media for the latest event updates and
            inspiration
          </p>

          {/* Instagram Link */}
          <a
            href="https://instagram.com/your_salon"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
            style={{
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
              color: FRONTEND_COLORS.WHITE,
            }}
          >
            <FaInstagram size={24} />
            Follow Us on Instagram
            <FaExternalLinkAlt size={18} />
          </a>
        </div>

        {/* Divider */}
        <div
          className="w-24 h-1 rounded-full mb-12"
          style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
        ></div>

        {/* Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {mediaData.map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="relative group overflow-hidden rounded-3xl shadow-lg transition-all duration-300 h-[320px]"
            >
              {item.type === "image" ? (
                <>
                  <img
                    src={item.src}
                    alt={`media-${i}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-40 transition-opacity duration-300"
                    style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                  ></div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div
                      className="p-4 rounded-full"
                      style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
                    >
                      <FaExternalLinkAlt
                        size={24}
                        style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <video
                  src={item.src}
                  controls
                  className="w-full h-full object-cover"
                />
              )}
            </a>
          ))}
        </div>

        {/* Call to Action */}
        <div
          className="mt-16 w-full rounded-3xl p-12 text-center"
          style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
        >
          <h3
            className="text-3xl font-bold mb-4"
            style={{ color: FRONTEND_COLORS.GRAY_900 }}
          >
            Ready to Book Your Event?
          </h3>
          <p
            className="text-lg mb-8"
            style={{ color: FRONTEND_COLORS.GRAY_600 }}
          >
            Scroll up to fill out our booking form and let's make your event
            unforgettable!
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-lg"
            style={{
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
              color: FRONTEND_COLORS.WHITE,
            }}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupUs;
