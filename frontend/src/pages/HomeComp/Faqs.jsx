import React, { useState } from "react";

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
      className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 p-5"
    >
      <button
        onClick={() => toggleFaq(index)}
        className="w-full flex justify-between items-center gap-4 text-left"
      >
        <span className="text-[#1A1A1A] font-medium text-base md:text-lg group-hover:text-[#C59D5F] transition-colors">
          {faq.question}
        </span>

        <span className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 text-[#C59D5F] text-xl leading-none shrink-0 group-hover:border-[#C59D5F] transition">
          {openIndex === index ? "−" : "+"}
        </span>
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ${
          openIndex === index ? "max-h-40 mt-3" : "max-h-0"
        }`}
      >
        <p className="text-gray-500 text-sm md:text-base leading-relaxed">
          {faq.answer}
        </p>
      </div>
    </div>
  );

  return (
    <section className="py-24 bg-[#FAFAFA]">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-bold text-[#1A1A1A]">
            Frequently Asked Questions
          </h2>
          <div className="w-24 h-1 bg-[#C59D5F] mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-5">
            {faqs.slice(0, 3).map((faq, idx) => renderFaq(faq, idx))}
          </div>

          <div className="space-y-5">
            {faqs.slice(3, 6).map((faq, idx) =>
              renderFaq(faq, idx + 3)
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faqs;