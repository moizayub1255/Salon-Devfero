import React from "react";
import { useToast } from "../../components/Toast";

export const CardPayment = () => {
  const toast = useToast();

  const handleCardPayment = () => {
    toast.push("Card payment approved, admin and client notified.", "success");
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition">
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-purple-100 p-3 rounded-full">
          <svg
            className="w-6 h-6 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h10m4 0a1 1 0 11-2 0m2 0a1 1 0 10-2 0m-9 0a1 1 0 11-2 0m2 0a1 1 0 10-2 0M3 7a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Card Payment</h3>
      </div>
      <p className="text-gray-600 mb-4">
        Process card payment for your clients. Automatic notifications will be
        sent to admin and the client.
      </p>
      <button
        onClick={handleCardPayment}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded transition"
      >
        Process Card Payment
      </button>
    </div>
  );
};

export default CardPayment;
