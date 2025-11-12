import React from "react";
import { useToast } from "../../components/Toast";

export const PaymentLink = () => {
  const toast = useToast();

  const handleGeneratePaymentLink = () => {
    toast.push("Payment link generated.", "success");
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition">
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-blue-100 p-3 rounded-full">
          <svg
            className="w-6 h-6 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.658 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Payment Link</h3>
      </div>
      <p className="text-gray-600 mb-4">
        Generate a payment link to send to your client for online payment.
      </p>
      <button
        onClick={handleGeneratePaymentLink}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition"
      >
        Generate Link
      </button>
    </div>
  );
};

export default PaymentLink;
