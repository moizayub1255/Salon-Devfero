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
    <section className="relative bg-gradient-to-b from-[#F7E9E3] via-[#fffaf7] to-white">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#C59D5F]/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-80 h-80 rounded-full bg-pink-200/25 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[640px] h-[640px] rounded-full bg-white/40 blur-3xl" />
      </div>

      <div className="relative">
        {/* Header */}
        <div className="py-10 lg:py-14">
          <div className="container mx-auto px-4">
            <div className="flex flex-col items-center text-center">
              {/* <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur px-4 py-2 rounded-full border border-white/60 shadow-sm">
                <span className="inline-flex w-2 h-2 rounded-full bg-[#C59D5F]" />
                <span className="text-sm font-semibold tracking-wide text-[#2c2c2c]">
                  Visit our Manchester salon
                </span>
              </div> */}

              <h1 className="mt-5 text-4xl lg:text-6xl font-black text-[#2c2c2c] leading-tight tracking-tight">
                How to find us?
              </h1>
              <div className="mt-4 w-24 h-1.5 bg-[#C59D5F] rounded-full" />

              <p className="mt-6 text-lg text-gray-600 max-w-2xl">
                Visit our luxurious salon in the heart of Manchester for an
                unforgettable beauty experience.
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 pb-14 lg:pb-18">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left column */}
            <div className="space-y-6 lg:space-y-8">
              {/* Address card */}
              <div className="group bg-white/70 backdrop-blur rounded-3xl border border-white/70 shadow-[0_18px_60px_-35px_rgba(0,0,0,0.45)] hover:shadow-[0_22px_70px_-38px_rgba(0,0,0,0.55)] transition-shadow p-7 lg:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#F7E9E3] border border-[#C59D5F]/25 flex items-center justify-center flex-shrink-0 shadow-sm">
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

                  <div className="min-w-0">
                    <h2 className="text-2xl font-bold text-[#2c2c2c] mb-1">
                      Janea Nails & Beauty
                    </h2>
                    <p className="text-gray-700 text-lg leading-relaxed">
                      15-17 Chapel Walks, Manchester M2 1HN
                    </p>

                    <div className="mt-5 flex items-center gap-3 text-gray-800">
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
                      <span className="font-semibold">
                        Phone: 0161 376 5648
                      </span>
                    </div>

                    {/* Hover underline accent */}
                    <div className="mt-4 h-px bg-gradient-to-r from-transparent via-[#C59D5F]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>

              {/* Opening hours card */}
              <div className="bg-white/70 backdrop-blur rounded-3xl border border-white/70 shadow-[0_14px_50px_-40px_rgba(0,0,0,0.45)] p-7 lg:p-8">
                <h3 className="text-2xl font-bold text-[#2c2c2c] mb-5 flex items-center gap-3">
                  <span className="inline-flex w-10 h-10 rounded-2xl bg-[#F7E9E3] border border-[#C59D5F]/20 items-center justify-center">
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
                  </span>
                  <span>Opening Hours</span>
                </h3>

                <div className="rounded-2xl border border-gray-100 bg-white/60 overflow-hidden">
                  <div className="divide-y divide-gray-100">
                    {openingHours.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between py-3.5 px-5"
                      >
                        <span
                          className={`font-semibold ${
                            item.day === "Sunday"
                              ? "text-red-500"
                              : "text-gray-800"
                          }`}
                        >
                          {item.day}
                        </span>
                        <span
                          className={`font-bold ${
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

                <p className="mt-4 text-sm text-gray-500">
                  Walk-ins welcome. For the best slots, book ahead.
                </p>
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-6 lg:space-y-8">
              {/* Map */}
              <div className="bg-white/70 backdrop-blur rounded-3xl border border-white/70 shadow-[0_14px_55px_-45px_rgba(0,0,0,0.45)] overflow-hidden">
                <div className="p-3 bg-gradient-to-r from-[#C59D5F]/20 via-white/40 to-transparent">
                  <div className="h-96 lg:h-[440px] rounded-2xl overflow-hidden border border-[#C59D5F]/20 shadow-sm">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d151986.11818208304!2d-2.3882716442229968!3d53.47233644543175!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487a4d4c5226f5db%3A0xd9be143804fe6baa!2sManchester%2C%20UK!5e0!3m2!1sen!2s!4v1760720054307!5m2!1sen!2s"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full"
                      title="Salon location map"
                    ></iframe>
                  </div>
                </div>

                <div className="p-4 bg-gray-50/70 border-t border-gray-100">
                  <p className="text-xs text-gray-500 text-center">
                    Map data ©2025 Google | Terms | Report a map error
                  </p>
                </div>
              </div>

              {/* Rating / brand card */}
              <div className="relative bg-white/70 backdrop-blur rounded-3xl border border-white/70 shadow-[0_14px_55px_-45px_rgba(0,0,0,0.45)] p-7 lg:p-8 overflow-hidden">
                {/* Decorative blobs */}
                <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#C59D5F]/25 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-pink-200/30 blur-2xl" />

                <div className="relative">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-[#F7E9E3] border border-[#C59D5F]/20 rounded-full flex items-center justify-center">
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
                      <h4 className="text-xl font-bold text-[#2c2c2c]">
                        Jones Nails & Beauty
                      </h4>
                      <p className="text-gray-600">
                        15-17 Chapel Walks, Manchester M2 1HN
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-0.5 text-[#C59D5F]">
                      {"★".repeat(5)}
                    </div>
                    <span className="text-lg font-extrabold text-[#2c2c2c]">
                      4.6
                    </span>
                    <span className="text-gray-500 text-sm">(240 reviews)</span>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed">
                    Experience the luxury of our premium nail and beauty
                    services in the heart of Manchester city center.
                  </p>

                  <div className="mt-5 h-px bg-gradient-to-r from-[#C59D5F]/0 via-[#C59D5F]/40 to-[#C59D5F]/0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FindUs;
