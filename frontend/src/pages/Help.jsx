import React, { useState } from "react";
import Layout from "../components/Layout";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Help = () => {
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [activeTab, setActiveTab] = useState("faq");

  const faqCategories = [
    {
      id: "booking",
      title: "Booking & Appointments",
      icon: (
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
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      questions: [
        {
          id: 1,
          question: "How do I book an appointment online?",
          answer:
            "Visit our website or mobile app, select your preferred salon location, choose your services, pick an available time slot, and complete your booking with payment details. You'll receive instant confirmation via email and SMS.",
        },
        {
          id: 2,
          question: "What's your cancellation policy?",
          answer:
            "You can cancel or reschedule appointments up to 12 hours in advance without any charges. Cancellations within 12 hours may incur a 50% fee. No-shows will be charged the full service amount.",
        },
        {
          id: 3,
          question: "Do you accept walk-in appointments?",
          answer:
            "Yes, we welcome walk-in clients based on stylist availability. However, we highly recommend booking in advance to secure your preferred time and avoid waiting.",
        },
        {
          id: 4,
          question: "Can I book multiple services in one appointment?",
          answer:
            "Absolutely! Our online booking system allows you to select multiple services. The system will automatically calculate the total time required and show available slots that can accommodate all your chosen services.",
        },
        {
          id: 5,
          question: "How far in advance can I book appointments?",
          answer:
            "You can book appointments up to 90 days in advance. For special events or group bookings, please contact our customer service team for extended booking options.",
        },
        {
          id: 6,
          question: "Do you offer waiting list for fully booked slots?",
          answer:
            "Yes, you can join our waiting list for fully booked time slots. If a cancellation occurs, we'll notify you immediately via SMS and email to confirm your appointment.",
        },
      ],
    },
    {
      id: "services",
      title: "Services & Pricing",
      icon: (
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
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      questions: [
        {
          id: 7,
          question: "What's included in your service packages?",
          answer:
            "All our service packages include professional consultation, the main service, complementary treatments (hot towel, scalp massage), premium products, and style finishing. Detailed inclusions are specified with each package.",
        },
        {
          id: 8,
          question: "Do you offer student or senior discounts?",
          answer:
            "We offer 15% discount for students and seniors with valid ID from Monday to Thursday. Corporate discounts are also available for companies with 10+ employees.",
        },
        {
          id: 9,
          question: "Are your products available for purchase?",
          answer:
            "Yes, all professional-grade products used in our salons are available for retail purchase. Our stylists can provide personalized product recommendations based on your hair and skin type.",
        },
        {
          id: 10,
          question: "Do you use organic or cruelty-free products?",
          answer:
            "We offer a range of organic, vegan, and cruelty-free products. Please inform your stylist about your preferences, and they'll recommend suitable options from our premium product lines.",
        },
        {
          id: 11,
          question: "What payment methods do you accept?",
          answer:
            "We accept all major credit/debit cards, mobile payments (Apple Pay, Google Pay), PayPal, and cash. Corporate accounts and gift cards are also accepted.",
        },
        {
          id: 12,
          question: "Are your prices inclusive of taxes?",
          answer:
            "Yes, all displayed prices include applicable taxes. There are no hidden charges - the price you see is what you pay.",
        },
      ],
    },
    {
      id: "salons",
      title: "Salon Locations & Facilities",
      icon: (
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
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
      questions: [
        {
          id: 13,
          question: "How do I find the nearest salon?",
          answer:
            "Use our interactive salon locator on the website or mobile app. You can search by postcode, city, or use your current location. Filter results by services, ratings, or availability.",
        },
        {
          id: 14,
          question: "Do all locations offer the same services?",
          answer:
            "Core services are available at all locations, while specialized treatments and premium packages may vary. Flagship locations offer extended services - check individual salon pages for details.",
        },
        {
          id: 15,
          question: "Is parking available at your salons?",
          answer:
            "Most locations offer complimentary valet parking or validated parking. City-center locations have nearby parking facilities with special rates for our clients.",
        },
        {
          id: 16,
          question: "Are your salons wheelchair accessible?",
          answer:
            "Yes, all our salons are fully wheelchair accessible with ramps, wide doorways, and accessible washrooms. Please notify us in advance for any special requirements.",
        },
        {
          id: 17,
          question: "Do you have WiFi available for clients?",
          answer:
            "Complimentary high-speed WiFi is available at all locations. Ask our reception staff for the password when you arrive.",
        },
        {
          id: 18,
          question: "Can I host private events at your salons?",
          answer:
            "Yes, we offer private salon hire for special events, corporate gatherings, and celebrations. Contact our events team for customized packages and availability.",
        },
      ],
    },
    {
      id: "technical",
      title: "Technical Support",
      icon: (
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
            d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
          />
        </svg>
      ),
      questions: [
        {
          id: 19,
          question: "The website isn't loading properly - what should I do?",
          answer:
            "Clear your browser cache and cookies, try using a different browser, or restart your device. If issues persist, contact our technical support team with details of the error message.",
        },
        {
          id: 20,
          question: "I didn't receive my booking confirmation - what now?",
          answer:
            "Check your spam folder first. If you still can't find it, log into your account to view booking history or contact customer service with your booking reference number.",
        },
        {
          id: 21,
          question: "How do I reset my password?",
          answer:
            "Click 'Forgot Password' on the login page, enter your registered email, and follow the instructions sent to your inbox. Reset links expire after 24 hours for security.",
        },
        {
          id: 22,
          question: "The mobile app keeps crashing - how to fix?",
          answer:
            "Update to the latest version from App Store or Google Play. If problems continue, uninstall and reinstall the app, ensuring you have sufficient storage space.",
        },
      ],
    },
  ];

  const contactMethods = [
    {
      title: "Phone Support",
      description: "Speak directly with our customer service team",
      details: "1-800-SALON-HELP (1-800-725-6643)",
      availability: "Mon-Sun: 8:00 AM - 10:00 PM GMT",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
          />
        </svg>
      ),
    },
    {
      title: "Email Support",
      description: "Send us your queries and we'll respond within 24 hours",
      details: "support@premiumsalon.com",
      availability: "24/7 - Response within 24 hours",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      title: "Live Chat",
      description: "Instant help through our online chat system",
      details: "Available on website and mobile app",
      availability: "Mon-Fri: 9:00 AM - 8:00 PM GMT",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      ),
    },
  ];

  const manchesterSalons = [
    {
      name: "Manchester City Centre",
      address: "12 King Street, Manchester M2 6AW",
      phone: "+44 161 123 4567",
      hours: "Mon-Sat: 9AM-8PM, Sun: 10AM-6PM",
      services: ["All Services", "Premium Packages", "Private Events"],
      features: ["Valet Parking", "Refreshment Bar", "Business Lounge"],
    },
    {
      name: "Manchester Spinningfields",
      address: "45 The Avenue, Spinningfields, Manchester M3 3BF",
      phone: "+44 161 234 5678",
      hours: "Mon-Fri: 8AM-9PM, Sat-Sun: 9AM-7PM",
      services: ["Executive Services", "Corporate Packages", "Skin Treatments"],
      features: [
        "Underground Parking",
        "Private Suites",
        "Conference Facility",
      ],
    },
    {
      name: "Manchester Northern Quarter",
      address: "78 Thomas Street, Northern Quarter, Manchester M4 1EY",
      phone: "+44 161 345 6789",
      hours: "Mon-Sun: 10AM-8PM",
      services: ["Creative Styling", "Beard Art", "Traditional Barbering"],
      features: ["Art Gallery", "Coffee Shop", "Music Lounge"],
    },
  ];

  const toggleFAQ = (id) => {
    setActiveFAQ(activeFAQ === id ? null : id);
  };

  return (
    <Layout>
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-[#3D3D3D] text-white py-20">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            How Can We Help?
          </h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8">
            Comprehensive support for all your grooming needs across 40+ global
            locations
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <button
              onClick={() => setActiveTab("faq")}
              className={`px-8 py-4 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === "faq"
                  ? "bg-[#C59D5F] text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              FAQ & Support
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              className={`px-8 py-4 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === "contact"
                  ? "bg-[#C59D5F] text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Contact & Locations
            </button>
            <button
              onClick={() => setActiveTab("locations")}
              className={`px-8 py-4 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === "locations"
                  ? "bg-[#C59D5F] text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Find Salons
            </button>
          </div>

          {activeTab === "faq" && (
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12 text-center">
                Frequently Asked Questions
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {faqCategories.map((category) => (
                  <div
                    key={category.id}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100"
                  >
                    <div className="flex items-center p-6 bg-gradient-to-r from-[#F7E9E3] to-white rounded-t-2xl">
                      <div className="flex items-center justify-center w-12 h-12 bg-[#C59D5F] rounded-lg text-white mr-4">
                        {category.icon}
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {category.title}
                      </h3>
                    </div>

                    <div className="p-6 space-y-4">
                      {category.questions.map((item) => (
                        <div
                          key={item.id}
                          className="border-b border-gray-100 last:border-b-0"
                        >
                          <button
                            onClick={() => toggleFAQ(item.id)}
                            className="flex justify-between items-center w-full text-left py-4 font-semibold text-gray-800 hover:text-[#C59D5F] transition-colors duration-300"
                          >
                            <span className="text-left pr-4">
                              {item.question}
                            </span>
                            <svg
                              className={`w-5 h-5 transition-transform duration-300 flex-shrink-0 ${
                                activeFAQ === item.id ? "rotate-180" : ""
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

                          {activeFAQ === item.id && (
                            <div className="pb-4 text-gray-600 leading-relaxed animate-fadeIn">
                              {item.answer}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12 text-center">
                Contact Us & Visit Our Salons
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-8">
                    Get In Touch
                  </h3>
                  <div className="space-y-6">
                    {contactMethods.map((method, index) => (
                      <div
                        key={index}
                        className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
                      >
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 bg-[#C59D5F] rounded-full flex items-center justify-center text-white flex-shrink-0">
                            {method.icon}
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-gray-800 mb-2">
                              {method.title}
                            </h4>
                            <p className="text-gray-600 mb-3">
                              {method.description}
                            </p>
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <p className="font-semibold text-gray-800">
                                {method.details}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                {method.availability}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-gradient-to-br from-[#F7E9E3] to-white rounded-2xl shadow-lg p-8 mt-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6">
                      Send us a Message
                    </h3>
                    <form className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-gray-700 font-semibold mb-2">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent"
                            placeholder="Enter your full name"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-2">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent"
                            placeholder="Enter your email"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent"
                          placeholder="+44 123 456 7890"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">
                          Subject *
                        </label>
                        <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent">
                          <option>General Inquiry</option>
                          <option>Booking Assistance</option>
                          <option>Service Feedback</option>
                          <option>Technical Support</option>
                          <option>Complaint</option>
                          <option>Partnership</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">
                          Message *
                        </label>
                        <textarea
                          rows="5"
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent"
                          placeholder="Please describe your issue or question in detail..."
                        ></textarea>
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-[#C59D5F] text-white py-4 rounded-lg font-semibold hover:bg-[#b38d4f] transition-colors duration-300"
                      >
                        Send Message
                      </button>
                    </form>
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">
                    Visit Our Manchester Flagship
                  </h3>
                  <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="h-96 w-full">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2374.355646055203!2d-2.247226123027993!3d53.48138747223848!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487bb1c16ecb7cd7%3A0x35dcb3bed8a2f5f1!2sManchester%2C%20UK!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Manchester Salon Location"
                      ></iframe>
                    </div>
                    <div className="p-6">
                      <h4 className="text-xl font-bold text-gray-800 mb-4">
                        Manchester City Centre Flagship
                      </h4>
                      <div className="space-y-2 text-gray-600">
                        <p>📍 12 King Street, Manchester M2 6AW</p>
                        <p>📞 +44 161 123 4567</p>
                        <p>🕒 Mon-Sat: 9AM-8PM, Sun: 10AM-6PM</p>
                        <p>🚗 Valet Parking Available</p>
                        <p>♿ Fully Accessible</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "locations" && (
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12 text-center">
                Find Your Perfect Salon Experience
              </h2>

              <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
                <div className="flex items-center mb-6">
                  <svg
                    className="w-8 h-8 text-[#C59D5F] mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <h3 className="text-2xl font-bold text-gray-800">
                    Global Salon Locator
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      City, Postcode or Region
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent"
                      placeholder="e.g., Manchester, M2 6AW, or UK"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Services Needed
                    </label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent">
                      <option>All Services</option>
                      <option>Haircut & Styling</option>
                      <option>Hair Coloring</option>
                      <option>Beard Grooming</option>
                      <option>Facial Treatments</option>
                      <option>Traditional Shaves</option>
                      <option>Premium Packages</option>
                      <option>Skin Treatments</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Salon Features
                    </label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent">
                      <option>Any Features</option>
                      <option>Parking Available</option>
                      <option>Wheelchair Access</option>
                      <option>Private Suites</option>
                      <option>Refreshment Bar</option>
                      <option>Business Facilities</option>
                      <option>Event Space</option>
                    </select>
                  </div>
                </div>

                <button className="w-full bg-[#C59D5F] text-white py-4 rounded-lg font-semibold hover:bg-[#b38d4f] transition-colors duration-300 text-lg">
                  Search 40+ Salons Worldwide
                </button>
              </div>

              <div className="mb-12">
                <h3 className="text-3xl font-bold text-gray-800 mb-8 text-center">
                  Manchester Locations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {manchesterSalons.map((salon, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
                    >
                      <div className="p-6">
                        <h4 className="text-xl font-bold text-gray-800 mb-3">
                          {salon.name}
                        </h4>
                        <div className="space-y-3 mb-4">
                          <p className="text-gray-600 flex items-start">
                            <svg
                              className="w-5 h-5 text-[#C59D5F] mr-2 mt-0.5 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                            </svg>
                            {salon.address}
                          </p>
                          <p className="text-gray-600 flex items-start">
                            <svg
                              className="w-5 h-5 text-[#C59D5F] mr-2 mt-0.5 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                              />
                            </svg>
                            {salon.phone}
                          </p>
                          <p className="text-gray-600 flex items-start">
                            <svg
                              className="w-5 h-5 text-[#C59D5F] mr-2 mt-0.5 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {salon.hours}
                          </p>
                        </div>
                        <div className="mb-4">
                          <h5 className="font-semibold text-gray-800 mb-2">
                            Services:
                          </h5>
                          <div className="flex flex-wrap gap-1">
                            {salon.services.map((service, i) => (
                              <span
                                key={i}
                                className="bg-[#F7E9E3] text-gray-700 px-2 py-1 rounded text-sm"
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h5 className="font-semibold text-gray-800 mb-2">
                            Features:
                          </h5>
                          <div className="flex flex-wrap gap-1">
                            {salon.features.map((feature, i) => (
                              <span
                                key={i}
                                className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-sm"
                              >
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="border-t border-gray-100 p-4">
                        <button className="w-full bg-[#C59D5F] text-white py-2 rounded-lg font-semibold hover:bg-[#b38d4f] transition-colors duration-300">
                          Book This Location
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center bg-gradient-to-r from-[#F7E9E3] to-white rounded-2xl p-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  Global Presence
                </h3>
                <p className="text-gray-600 mb-6">
                  With 40+ salons across 15 countries, we bring world-class
                  grooming experiences to major cities worldwide.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="font-semibold text-[#C59D5F]">
                      United Kingdom
                    </div>
                    <div className="text-gray-600">8 Locations</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="font-semibold text-[#C59D5F]">
                      United States
                    </div>
                    <div className="text-gray-600">12 Locations</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="font-semibold text-[#C59D5F]">Canada</div>
                    <div className="text-gray-600">5 Locations</div>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="font-semibold text-[#C59D5F]">
                      Australia
                    </div>
                    <div className="text-gray-600">4 Locations</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Help;
