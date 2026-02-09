import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const PaymentSettings = ({ settings, onSave, saving }) => {
  const [paymentSettings, setPaymentSettings] = useState({
    cashPaymentEnabled: true,
    onlinePaymentEnabled: false,
    advancePaymentPercentage: 30,
  });

  useEffect(() => {
    if (settings && settings.paymentSettings) {
      setPaymentSettings(settings.paymentSettings);
    }
  }, [settings]);

  const handleToggle = (key) => {
    setPaymentSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handlePercentageChange = (e) => {
    const value = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
    setPaymentSettings((prev) => ({
      ...prev,
      advancePaymentPercentage: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave({
      paymentSettings,
    });
  };

  const paymentMethods = [
    {
      key: "cashPaymentEnabled",
      label: "Cash Payment",
      description: "Allow customers to pay in cash at the time of service",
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
            strokeWidth="2"
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      key: "onlinePaymentEnabled",
      label: "Online Payment",
      description:
        "Allow customers to pay online (credit card, digital wallets, etc.)",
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
            strokeWidth="2"
            d="M3 10h18M7 15h8m4 0a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="settings-form space-y-6">
      <div className="settings-section bg-white rounded-lg p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Payment Methods
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Configure available payment methods for customers
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {paymentMethods.map((method) => (
            <div
              key={method.key}
              className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 bg-white hover:shadow-sm transition-shadow"
            >
              <div
                className="flex-shrink-0 mt-1"
                style={{ color: THEME.SECONDARY }}
              >
                {method.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-gray-900">
                  {method.label}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {method.description}
                </p>
              </div>
              <div className="flex-shrink-0 ml-4">
                <button
                  type="button"
                  onClick={() => handleToggle(method.key)}
                  className={`relative inline-flex items-center h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors ${
                    paymentSettings[method.key] ? "" : "bg-gray-300"
                  }`}
                  style={
                    paymentSettings[method.key]
                      ? {
                          background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                        }
                      : {}
                  }
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      paymentSettings[method.key]
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Advance Payment Section */}
        <div className="border-t border-gray-200 pt-6">
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Advance Payment Policy
            </h4>
            <p className="text-sm text-gray-600">
              Set the percentage of service cost that customers must pay in
              advance when booking
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Advance Payment Percentage
                  </label>
                  <span
                    className="text-lg font-bold"
                    style={{ color: THEME.SECONDARY }}
                  >
                    {paymentSettings.advancePaymentPercentage}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={paymentSettings.advancePaymentPercentage}
                  onChange={handlePercentageChange}
                  className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                  style={{
                    "--color": `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                  }}
                />
                <div className="flex justify-between text-xs text-gray-600 mt-2">
                  <span>No advance</span>
                  <span>Full advance</span>
                </div>
              </div>

              <div
                className="p-3 rounded-lg border"
                style={{
                  backgroundColor: "rgba(233, 147, 174, 0.1)",
                  borderColor: "rgba(212, 51, 101, 0.2)",
                }}
              >
                <p
                  className="text-sm"
                  style={{ color: "rgba(100, 50, 80, 0.8)" }}
                >
                  Example: If a service costs $100 and advance payment is set to
                  30%, customers must pay $30 upfront when booking.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Future Features Box */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            Coming Soon Features:
          </h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Credit card and debit card payment processing</li>
            <li>Digital wallet integration (Apple Pay, Google Pay)</li>
            <li>Bank transfer options</li>
            <li>Installment payment plans</li>
            <li>Refund and cancellation policies</li>
            <li>Receipt generation and email delivery</li>
            <li>Payment history and invoicing</li>
          </ul>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2 text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
            boxShadow: "0 4px 6px rgba(212, 51, 101, 0.15)",
          }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default PaymentSettings;
