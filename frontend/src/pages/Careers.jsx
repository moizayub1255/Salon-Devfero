import React from "react";
import Layout from "../components/Layout";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Careers = () => {
  const roles = [
    {
      title: "Hair Stylist",
      level: "Mid / Senior",
      description:
        "Create precision styles with a focus on quality products and customer comfort.",
    },
    {
      title: "Barber",
      level: "Full-time",
      description:
        "Deliver classic and modern grooming services with consistent attention to detail.",
    },
    {
      title: "Beauty Therapist",
      level: "Contract / Part-time",
      description:
        "Perform facials and treatments while maintaining a premium client experience.",
    },
    {
      title: "Salon Receptionist",
      level: "Full-time",
      description:
        "Support appointments, greet clients, and help create a welcoming environment.",
    },
  ];

  return (
    <Layout>
      <section className="relative overflow-hidden pt-28 pb-16">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${FRONTEND_COLORS.BLACK}, #111827)`,
          }}
        />

        <div className="absolute inset-0 opacity-15">
          <div
            className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl"
            style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}66` }}
          />
          <div
            className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl"
            style={{ backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}4d` }}
          />
        </div>

        <div className="relative container mx-auto px-4 z-10">
          <div className="max-w-3xl">
            <div
              className="inline-flex items-center px-5 py-2 rounded-full mb-6"
              style={{
                backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1f`,
                border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}40`,
              }}
            >
              <span
                className="text-sm font-semibold tracking-[0.2em] uppercase"
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              >
                Careers
              </span>
            </div>

            <h1
              className="text-5xl md:text-7xl font-bold leading-tight"
              style={{ color: FRONTEND_COLORS.WHITE }}
            >
              Join Our Team
            </h1>

            <p className="mt-6 text-lg md:text-xl text-white/80 leading-relaxed">
              Work with a team that values expertise, consistency, and premium
              client care. Explore available roles and apply.
            </p>
          </div>
        </div>
      </section>

      <section
        className="py-14"
        style={{ backgroundColor: FRONTEND_COLORS.WHITE }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2
              className="text-4xl font-bold"
              style={{ color: FRONTEND_COLORS.BLACK }}
            >
              Open Positions
            </h2>
            <p className="mt-4 text-gray-700 text-lg">
              Choose a role that matches your skills and start a premium career
              journey.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {roles.map((role, idx) => (
              <div
                key={idx}
                className="rounded-3xl border overflow-hidden"
                style={{ borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}` }}
              >
                <div
                  className="p-8"
                  style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}
                >
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h3
                        className="text-3xl font-bold"
                        style={{ color: FRONTEND_COLORS.BLACK }}
                      >
                        {role.title}
                      </h3>
                      <p className="mt-2 text-gray-700 font-semibold">
                        {role.level}
                      </p>
                    </div>
                    <div
                      className="min-w-[54px] h-[54px] rounded-2xl flex items-center justify-center"
                      style={{
                        backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1f`,
                        border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}40`,
                      }}
                    >
                      <span
                        className="font-bold"
                        style={{
                          color: FRONTEND_COLORS.PRIMARY_ACCENT,
                          fontSize: 18,
                        }}
                      >
                        {idx + 1}
                      </span>
                    </div>
                  </div>

                  <p className="mt-6 text-gray-700 leading-relaxed text-lg">
                    {role.description}
                  </p>

                  <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <a
                      href="#apply"
                      className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold transition-all duration-300"
                      style={{
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        color: FRONTEND_COLORS.WHITE,
                      }}
                    >
                      Apply
                    </a>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold transition-all duration-300"
                      style={{
                        backgroundColor: FRONTEND_COLORS.WHITE,
                        color: FRONTEND_COLORS.BLACK,
                        border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}80`,
                      }}
                      onClick={() => {
                        // no-op: placeholder for future modal
                        window.location.hash = "#apply";
                      }}
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="apply"
        className="py-16"
        style={{ backgroundColor: FRONTEND_COLORS.GRAY_100 }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div
              className="rounded-3xl border overflow-hidden"
              style={{
                borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}80`,
                backgroundColor: FRONTEND_COLORS.WHITE,
              }}
            >
              <div className="p-10 md:p-12">
                <h2
                  className="text-4xl font-bold"
                  style={{ color: FRONTEND_COLORS.BLACK }}
                >
                  Application
                </h2>
                <p className="mt-4 text-gray-700 text-lg leading-relaxed">
                  Submit your details. Our team will review your application and
                  reach out if there is a match.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: FRONTEND_COLORS.BLACK }}
                    >
                      Full Name
                    </span>
                    <input
                      className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none"
                      style={{ borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}` }}
                      placeholder="Your name"
                    />
                  </label>

                  <label className="block">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: FRONTEND_COLORS.BLACK }}
                    >
                      Email
                    </span>
                    <input
                      type="email"
                      className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none"
                      style={{ borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}` }}
                      placeholder="you@example.com"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: FRONTEND_COLORS.BLACK }}
                    >
                      Role
                    </span>
                    <select
                      className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none"
                      style={{ borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}` }}
                      defaultValue="Hair Stylist"
                    >
                      {roles.map((r) => (
                        <option key={r.title} value={r.title}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block sm:col-span-2">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: FRONTEND_COLORS.BLACK }}
                    >
                      Message
                    </span>
                    <textarea
                      className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none min-h-[120px]"
                      style={{ borderColor: `${FRONTEND_COLORS.BORDER_LIGHT}` }}
                      placeholder="Tell us about your experience"
                    />
                  </label>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold transition-all duration-300"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      color: FRONTEND_COLORS.WHITE,
                    }}
                    onClick={() => {
                      // Placeholder: no backend wiring in this task
                      alert("Application submitted.");
                    }}
                  >
                    Submit Application
                  </button>
                  <a
                    href="/contact"
                    className="inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold transition-all duration-300"
                    style={{
                      backgroundColor: FRONTEND_COLORS.WHITE,
                      color: FRONTEND_COLORS.BLACK,
                      border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}80`,
                    }}
                  >
                    Contact Us
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden">
              <div className="relative h-full min-h-[420px]">
                <img
                  src="/hero3.webp"
                  alt="Team working"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.88) 100%)`,
                  }}
                />
                <div className="relative p-10 md:p-12 flex flex-col justify-end h-full">
                  <div
                    className="inline-flex items-center px-4 py-2 rounded-full mb-4"
                    style={{
                      backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}1f`,
                      border: `1px solid ${FRONTEND_COLORS.PRIMARY_ACCENT}40`,
                    }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    >
                      Why Work With Us
                    </span>
                  </div>

                  <ul className="space-y-4 text-white/85 text-lg">
                    <li className="leading-relaxed">
                      Premium brand standards and consistent training.
                    </li>
                    <li className="leading-relaxed">
                      Supportive team culture and clear expectations.
                    </li>
                    <li className="leading-relaxed">
                      Career growth through skill development.
                    </li>
                  </ul>

                  <div
                    className="mt-8 h-[2px] rounded-full"
                    style={{
                      backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT}70`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Careers;
