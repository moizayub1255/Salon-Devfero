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
      setPaymentSettings({
        cashPaymentEnabled: settings.paymentSettings.cashPaymentEnabled ?? true,
        onlinePaymentEnabled: false, // Permanently disabled
        advancePaymentPercentage:
          settings.paymentSettings.advancePaymentPercentage || 30,
      });
    }
  }, [settings]);

  const handleToggle = (key) => {
    if (key === "onlinePaymentEnabled") return; // Permanently disable toggle for online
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
    // Force online disabled before save
    const finalSettings = {
      ...paymentSettings,
      onlinePaymentEnabled: false,
    };
    await onSave({
      paymentSettings: finalSettings,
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
      enabled: true,
      toggleable: true,
    },
    {
      key: "onlinePaymentEnabled",
      label: "Online Payment",
      description:
        "Coming Soon - Credit card, digital wallets (permanently disabled)",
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
      enabled: false,
      toggleable: false,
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
            Configure available payment methods. Online payments coming soon
            (currently disabled).
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {paymentMethods.map((method) => (
            <div
              key={method.key}
              className={`flex items-start gap-4 p-4 rounded-lg border transition-all ${
                method.enabled
                  ? "border-green-200 bg-green-50 shadow-md"
                  : "border-gray-200 bg-gray-50 opacity-75"
              }`}
            >
              <div
                className="flex-shrink-0 mt-1"
                style={{
                  color: method.enabled ? THEME.SECONDARY : "#9CA3AF",
                }}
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
                {!method.toggleable && (
                  <p className="text-xs text-gray-500 mt-1 bg-yellow-50 px-2 py-1 rounded inline-block">
                    Coming Soon - Disabled
                  </p>
                )}
              </div>
              <div className="flex-shrink-0 ml-4">
                {method.toggleable ? (
                  <button
                    type="button"
                    onClick={() => handleToggle(method.key)}
                    className={`relative inline-flex items-center h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${paymentSettings[method.key] ? "bg-green-600" : "bg-gray-200"}`}
                    style={{
                      background: paymentSettings[method.key]
                        ? `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`
                        : "#e5e7eb",
                    }}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${paymentSettings[method.key] ? "translate-x-5" : "translate-x-0"}`}
                    />
                  </button>
                ) : (
                  <div className="w-11 h-6 bg-gray-300 rounded-full flex items-center pl-1">
                    <div className="w-4 h-4 bg-gray-400 rounded-full shadow" />
                  </div>
                )}
                <div
                  className={`ml-2 text-xs font-bold mt-1 ${method.enabled ? "text-green-700" : "text-gray-500"}`}
                >
                  {method.enabled ? "ACTIVE" : "DISABLED"}
                </div>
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
              Percentage for cash pre-bookings (online unavailable)
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Advance Payment %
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
              className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-2">
              <span>No advance</span>
              <span>Full prepay</span>
            </div>
          </div>
        </div>

        {/* Status Summary */}
        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border rounded-lg">
          <h4 className="text-sm font-semibold mb-2">Current Status:</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-green-100 p-2 rounded text-green-800">
              <strong>Cash:</strong> ✅ Active & Available
            </div>
            <div className="bg-gray-100 p-2 rounded text-gray-700">
              <strong>Online:</strong> 🚫 Coming Soon (Disabled)
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
          }}
        >
          {saving ? "Saving..." : "Save Payment Settings"}
        </button>
      </div>
    </form>
  );
};

export default PaymentSettings;
