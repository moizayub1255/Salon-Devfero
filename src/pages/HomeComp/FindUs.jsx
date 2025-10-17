import React from "react";

const FindUs = () => {
  const openingHours = [
    { day: "Monday", hours: "10am – 7pm" },
    { day: "Tuesday", hours: "10am – 7pm" },
    { day: "Wednesday", hours: "10am – 7pm" },
    { day: "Thursday", hours: "10am – 7pm" },
    { day: "Friday", hours: "10am – 7pm" },
    { day: "Saturday", hours: "10am – 6pm" },
    { day: "Sunday", hours: "CLOSED" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7E9E3] to-white">
      
      <div className="bg-white py-6">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-[#3D3D3D] mb-4">
            How to find us?
          </h1>
          <div className="w-24 h-1 bg-[#C59D5F] mx-auto mb-6"></div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Visit our luxurious salon in the heart of Manchester for an
            unforgettable beauty experience
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          
          <div className="space-y-8">
            
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-[#F7E9E3] rounded-full flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-6 h-6 text-[#C59D5F]"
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
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-[#3D3D3D] mb-2">
                    Janea Nails & Beauty
                  </h2>
                  <p className="text-gray-600 text-lg">
                    15-17 Chapel Walks, Manchester M2 1HN
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-[#C59D5F]"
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
                  <span className="text-gray-700 font-medium">
                    Phone: 0161 376 5648
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-[#3D3D3D] mb-6 flex items-center gap-3">
                <svg
                  className="w-6 h-6 text-[#C59D5F]"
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
                Opening Hours
              </h3>
              <div className="space-y-3">
                {openingHours.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0"
                  >
                    <span
                      className={`font-medium ${
                        item.day === "Sunday" ? "text-red-500" : "text-gray-700"
                      }`}
                    >
                      {item.day}
                    </span>
                    <span
                      className={`font-semibold ${
                        item.hours === "CLOSED"
                          ? "text-red-500"
                          : "text-[#C59D5F]"
                      }`}
                    >
                      {item.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
              <div className="h-96 lg:h-[400px]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d151986.11818208304!2d-2.3882716442229968!3d53.47233644543175!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487a4d4c5226f5db%3A0xd9be143804fe6baa!2sManchester%2C%20UK!5e0!3m2!1sen!2s!4v1760720054307!5m2!1sen!2s"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="rounded-2xl"
                ></iframe>
              </div>
              <div className="p-4 bg-gray-50 border-t border-gray-100">
                <p className="text-xs text-gray-500 text-center">
                  Map data ©2025 Google | Terms | Report a map error
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-[#F7E9E3] rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-[#C59D5F]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#3D3D3D]">
                    Jones Nails & Beauty
                  </h4>
                  <p className="text-gray-600">
                    15-17 Chapel Walks, Manchester M2 1HN
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex text-[#C59D5F] text-xl">
                  {"★".repeat(5)}
                </div>
                <span className="text-lg font-bold text-[#3D3D3D]">4.6</span>
                <span className="text-gray-500">(240 reviews)</span>
              </div>
              <p className="text-gray-600 text-sm">
                Experience the luxury of our premium nail and beauty services in
                the heart of Manchester city center.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FindUs;
