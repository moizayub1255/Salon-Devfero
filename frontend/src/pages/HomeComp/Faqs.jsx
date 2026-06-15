import React, { useState } from "react";
import { FRONTEND_COLORS } from "../../config/frontendColors";

const Faqs = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "How long does a nail appointment typically take?",
      answer:
        "A standard manicure takes approximately 45-60 minutes, while a full set of acrylic or gel extensions can take 90-120 minutes. We recommend booking accordingly and arriving 5 minutes before your appointment.",
    },
    {
      question: "What safety and hygiene measures do you follow?",
      answer:
        "We maintain the highest hygiene standards including sterilized equipment, disposable files, single-use liners, and regular deep cleaning of all surfaces. Our technicians wear gloves and masks during all services for your protection.",
    },
    {
      question: "Do I need to book an appointment in advance?",
      answer:
        "Yes, we strongly recommend booking in advance to secure your preferred time slot. Walk-ins are welcome subject to availability, but we cannot guarantee immediate service during peak hours, especially on weekends.",
    },
    {
      question: "What is your cancellation policy?",
      answer:
        "We require 24 hours notice for cancellations or rescheduling. Late cancellations or no-shows may incur a 50% service fee.",
    },
    {
      question: "How should I care for my nails?",
      answer:
        "We recommend cuticle oil daily, gloves for chores, avoiding harsh chemicals, and maintenance every 2–3 weeks.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept all major cards, cash, and digital payments including Apple Pay and Google Pay.",
    },
  ];

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const renderFaq = (faq, index) => (
    <div
      key={index}
      style={{
        backgroundColor: FRONTEND_COLORS.WHITE,
        borderRadius: "16px",
        border: `1px solid ${FRONTEND_COLORS.GRAY_200}`,
        boxShadow: FRONTEND_COLORS.SHADOW_SM,
        padding: "20px",
        transition: "box-shadow 0.3s",
        cursor: "pointer",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.boxShadow = FRONTEND_COLORS.SHADOW_LG)
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.boxShadow = FRONTEND_COLORS.SHADOW_SM)
      }
    >
      <button
        onClick={() => toggleFaq(index)}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          textAlign: "left",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
        }}
      >
        <span
          style={{
            color: "#1A1A1A",
            fontWeight: 500,
            fontSize: "clamp(14px, 2vw, 18px)",
            transition: "color 0.3s",
          }}
          onMouseEnter={(e) =>
            (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT)
          }
          onMouseLeave={(e) => (e.target.style.color = "#1A1A1A")}
        >
          {faq.question}
        </span>

        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            border: `1px solid ${FRONTEND_COLORS.GRAY_300}`,
            color: FRONTEND_COLORS.PRIMARY_ACCENT,
            fontSize: "20px",
            lineHeight: 1,
            flexShrink: 0,
            transition: "border-color 0.3s",
          }}
        >
          {openIndex === index ? "−" : "+"}
        </span>
      </button>

      <div
        style={{
          overflow: "hidden",
          transition: "all 0.3s",
          maxHeight: openIndex === index ? "160px" : 0,
          marginTop: openIndex === index ? "12px" : 0,
        }}
      >
        <p
          style={{
            color: FRONTEND_COLORS.GRAY_500,
            fontSize: "14px",
            lineHeight: 1.6,
          }}
        >
          {faq.answer}
        </p>
      </div>
    </div>
  );

  return (
    <section
      style={{ padding: "96px 16px", backgroundColor: FRONTEND_COLORS.GRAY_50 }}
    >
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <h2
            style={{
              fontSize: "clamp(32px, 5vw, 48px)",
              fontWeight: "bold",
              color: "#1A1A1A",
            }}
          >
            Frequently Asked Questions
          </h2>
          <div
            style={{
              width: "96px",
              height: "4px",
              backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
              margin: "16px auto 0",
              borderRadius: "9999px",
            }}
          ></div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-5">
            {faqs.slice(0, 3).map((faq, idx) => renderFaq(faq, idx))}
          </div>

          <div className="space-y-5">
            {faqs.slice(3, 6).map((faq, idx) => renderFaq(faq, idx + 3))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faqs;
