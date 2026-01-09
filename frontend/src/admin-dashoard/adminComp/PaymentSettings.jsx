import React, { useState, useEffect } from "react";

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
      <div className="settings-section bg-slate-800/50 rounded-lg p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white">Payment Methods</h3>
          <p className="text-sm text-slate-400 mt-1">
            Configure available payment methods for customers
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {paymentMethods.map((method) => (
            <div
              key={method.key}
              className="flex items-start gap-4 p-4 rounded-lg border border-slate-700 bg-slate-700/30 hover:bg-slate-700/50 transition-colors"
            >
              <div className="flex-shrink-0 mt-1" style={{ color: "#D43365" }}>
                {method.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-white">
                  {method.label}
                </h4>
                <p className="text-sm text-slate-400 mt-1">
                  {method.description}
                </p>
              </div>
              <div className="flex-shrink-0 ml-4">
                <button
                  type="button"
                  onClick={() => handleToggle(method.key)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors ${
                    paymentSettings[method.key] ? "" : "bg-slate-600"
                  }`}
                  style={
                    paymentSettings[method.key]
                      ? {
                          background:
                            "linear-gradient(to right, #E993AE, #D43365)",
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
        <div className="border-t border-slate-700 pt-6">
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-white mb-3">
              Advance Payment Policy
            </h4>
            <p className="text-sm text-slate-400">
              Set the percentage of service cost that customers must pay in
              advance when booking
            </p>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-4">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-slate-300">
                    Advance Payment Percentage
                  </label>
                  <span
                    className="text-lg font-bold"
                    style={{ color: "#D43365" }}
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
                  className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                  style={{
                    "--color": "linear-gradient(to right, #E993AE, #D43365)",
                  }}
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                  <span>No advance</span>
                  <span>Full advance</span>
                </div>
              </div>

              <div
                className="p-3 rounded-lg border"
                style={{
                  backgroundColor: "rgba(233, 147, 174, 0.1)",
                  borderColor: "rgba(212, 51, 101, 0.3)",
                }}
              >
                <p
                  className="text-sm"
                  style={{ color: "rgba(233, 147, 174, 0.9)" }}
                >
                  Example: If a service costs $100 and advance payment is set to
                  30%, customers must pay $30 upfront when booking.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        {/* <div className="mt-6 p-4 bg-amber-600/10 border border-amber-600/30 rounded-lg">
          <p className="text-sm text-amber-300">
            <strong>Note:</strong> These payment settings are currently UI-only
            configuration options. Actual payment processing will be implemented
            in a future update when a payment gateway is integrated.
          </p>
        </div> */}

        {/* Future Features Box */}
        <div className="mt-4 p-4 bg-blue-600/10 border border-blue-600/30 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-300 mb-2">
            Coming Soon Features:
          </h4>
          <ul className="text-sm text-blue-300 space-y-1 list-disc list-inside">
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
            background: "linear-gradient(to right, #E993AE, #D43365)",
            boxShadow: "0 10px 15px rgba(212, 51, 101, 0.2)",
          }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default PaymentSettings;
