import React, { useState, useEffect } from "react";

const NotificationSettings = ({ settings, onSave, saving }) => {
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    whatsappNotifications: false,
    smsNotifications: false,
  });

  useEffect(() => {
    if (settings && settings.notificationSettings) {
      setNotificationSettings(settings.notificationSettings);
    }
  }, [settings]);

  const handleToggle = (key) => {
    setNotificationSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave({
      notificationSettings,
    });
  };

  const notificationOptions = [
    {
      key: "emailNotifications",
      label: "Email Notifications",
      description:
        "Send appointment confirmations, reminders, and updates via email",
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
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      key: "whatsappNotifications",
      label: "WhatsApp Notifications",
      description: "Send appointment confirmations and reminders via WhatsApp",
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-9.746 9.798c0 2.734.732 5.41 2.124 7.738L2.792 22l8.141-2.136c2.268 1.236 4.82 1.887 7.548 1.887 9.761 0 17.696-7.942 17.696-17.696 0-4.735-1.88-9.184-5.288-12.533C20.464 2.969 15.913 1.265 11.051 1.265c-9.761 0-17.696 7.941-17.696 17.696z" />
        </svg>
      ),
    },
    {
      key: "smsNotifications",
      label: "SMS Notifications",
      description:
        "Send appointment confirmations and reminders via text message",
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
            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2h-2l-4 4v-4z"
          />
        </svg>
      ),
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="settings-form space-y-6">
      <div className="settings-section bg-slate-800/50 rounded-lg p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white">
            Notification Preferences
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Choose how your salon communicates with customers
          </p>
        </div>

        <div className="space-y-4">
          {notificationOptions.map((option) => (
            <div
              key={option.key}
              className="flex items-start gap-4 p-4 rounded-lg border border-slate-700 bg-slate-700/30 hover:bg-slate-700/50 transition-colors"
            >
              <div className="flex-shrink-0 mt-1" style={{ color: "#D43365" }}>
                {option.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-white">
                  {option.label}
                </h4>
                <p className="text-sm text-slate-400 mt-1">
                  {option.description}
                </p>
              </div>
              <div className="flex-shrink-0 ml-4">
                <button
                  type="button"
                  onClick={() => handleToggle(option.key)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors ${
                    notificationSettings[option.key] ? "" : "bg-slate-600"
                  }`}
                  style={
                    notificationSettings[option.key]
                      ? {
                          background:
                            "linear-gradient(to right, #E993AE, #D43365)",
                        }
                      : {}
                  }
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notificationSettings[option.key]
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info Box */}
        {/* <div className="mt-6 p-4 bg-amber-600/10 border border-amber-600/30 rounded-lg">
          <p className="text-sm text-amber-300">
            <strong>Note:</strong> These notification settings are currently
            UI-only and not connected to any backend notification service. The
            notification system will be implemented in a future update.
          </p>
        </div> */}

        {/* Future Features Box */}
        <div className="mt-4 p-4 bg-blue-600/10 border border-blue-600/30 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-300 mb-2">
            Coming Soon Features:
          </h4>
          <ul className="text-sm text-blue-300 space-y-1 list-disc list-inside">
            <li>Automatic booking confirmation notifications</li>
            <li>Appointment reminders (24 hours before)</li>
            <li>Cancellation and rescheduling notifications</li>
            <li>No-show follow-ups</li>
            <li>New booking alerts for staff</li>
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

export default NotificationSettings;
