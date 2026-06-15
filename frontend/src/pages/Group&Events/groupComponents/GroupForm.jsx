import React, { useState } from "react";
import { FRONTEND_COLORS } from "../../../config/frontendColors";
import {
  FaUser,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaUsers,
  FaCalendarAlt,
  FaClock,
  FaCommentDots,
  FaPaperPlane,
} from "react-icons/fa";

const GroupForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    location: "",
    numberOfPeople: "",
    eventDate: "",
    suitableTime: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Data:", formData);
    alert("Form Submitted!");
  };

  return (
    <div
      className="max-w-6xl mx-auto flex flex-col items-center px-4 py-20"
      style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
    >
      {/* Header */}
      <div className="text-center mb-16">
        <h2
          className="text-5xl font-bold mb-4"
          style={{ color: FRONTEND_COLORS.GRAY_900 }}
        >
          Book Your Group Event
        </h2>
        <p className="text-xl" style={{ color: FRONTEND_COLORS.GRAY_600 }}>
          Fill out the form below and our team will get back to you within 24
          hours.
        </p>
        <div
          className="w-24 h-1 mx-auto mt-6 rounded-full"
          style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
        ></div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full"
      >
        {/* Full Name */}
        <div className="md:col-span-2 relative group">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl transition-colors duration-300"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaUser
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Phone */}
        <div className="relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaPhone
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Email */}
        <div className="relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaEnvelope
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Location */}
        <div className="relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaMapMarkerAlt
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="text"
            name="location"
            placeholder="Location"
            value={formData.location}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Number of People */}
        <div className="relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaUsers
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="number"
            name="numberOfPeople"
            placeholder="Number of People"
            value={formData.numberOfPeople}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Event Date */}
        <div className="relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaCalendarAlt
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="date"
            name="eventDate"
            value={formData.eventDate}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Suitable Time */}
        <div className="relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaClock
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <input
            type="time"
            name="suitableTime"
            value={formData.suitableTime}
            onChange={handleChange}
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          />
        </div>

        {/* Message */}
        <div className="md:col-span-2 relative">
          <div
            className="absolute left-0 top-0 p-4 rounded-xl"
            style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
          >
            <FaCommentDots
              size={20}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
            />
          </div>
          <textarea
            name="message"
            placeholder="Let us know any special requests or ideas for your event..."
            value={formData.message}
            onChange={handleChange}
            rows="5"
            className="pl-16 w-full px-5 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none placeholder-gray-400 text-gray-700"
            style={{
              borderColor: FRONTEND_COLORS.GRAY_300,
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT)
            }
            onBlur={(e) =>
              (e.target.style.borderColor = FRONTEND_COLORS.GRAY_300)
            }
          ></textarea>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="md:col-span-2 py-4 px-8 rounded-xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
          style={{
            backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
            color: FRONTEND_COLORS.WHITE,
          }}
        >
          <FaPaperPlane size={20} />
          Send Message
        </button>
      </form>
    </div>
  );
};

export default GroupForm;
