import React, { useState } from "react";
import { FiChevronRight } from "react-icons/fi";

const faqData = [
  {
    question: "What services does your salon offer for groups?",
    answer:
      "We offer customized packages for hair, nails, skincare, and spa treatments specifically for group bookings.",
  },
  {
    question: "How can I book a group appointment?",
    answer:
      "You can fill out the group booking form on our website or call us directly to schedule your appointment.",
  },
  {
    question: "Can I reschedule my group booking?",
    answer:
      "Yes, you can reschedule your group booking up to 24 hours in advance without any extra charges.",
  },
  {
    question: "Do you provide refreshments during group events?",
    answer:
      "Yes, we offer complimentary drinks and snacks for all group bookings.",
  },
];

const Accordion = () => {
  // Multiple open: store array of indexes
  const [openIndexes, setOpenIndexes] = useState([]);

  const toggleAccordion = (index) => {
    if (openIndexes.includes(index)) {
      setOpenIndexes(openIndexes.filter((i) => i !== index));
    } else {
      setOpenIndexes([...openIndexes, index]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 bg-white">
      <h2 className="text-3xl font-semibold text-center text-[#3D3D3D] mb-6">
        Frequently Asked Questions
      </h2>

      <div className="flex flex-col">
        {faqData.map((item, index) => {
          const isOpen = openIndexes.includes(index);
          return (
            <div key={index} className="flex flex-col">
              {/* Question */}
              <div
                className="flex items-center justify-between cursor-pointer py-4 transition-colors duration-300 hover:text-[#C59D5F]"
                onClick={() => toggleAccordion(index)}
              >
                <div className="flex items-center gap-3">
                  {/* Arrow with rotation */}
                  <FiChevronRight
                    className={`text-[#C59D5F] text-xl transition-transform duration-300 ${
                      isOpen ? "rotate-90" : "rotate-0"
                    }`}
                  />
                  <span className="text-[#3D3D3D] font-semibold">
                    {item.question}
                  </span>
                </div>
              </div>

              {/* Answer */}
              <div
                className={`overflow-hidden transition-all duration-300 pl-8 ${
                  isOpen ? "max-h-96 py-1" : "max-h-0"
                }`}
              >
                <p className="text-gray-600">{item.answer}</p>
              </div>

              {/* Bottom line */}
              <div className="border-b border-gray-200"></div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Accordion;
