import React from "react";

const PayNowLaterModal = ({ open, onClose, onPayNow, onPayLater }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Payment Options</h2>
        <p className="mb-6">
          Would you like to pay now or pay later for this booking/inventory
          sale?
        </p>
        <div className="flex gap-4 justify-end">
          <button
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            onClick={onPayLater}
          >
            Pay Later
          </button>
          <button
            className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
            onClick={onPayNow}
          >
            Pay Now
          </button>
        </div>
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
          onClick={onClose}
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default PayNowLaterModal;
