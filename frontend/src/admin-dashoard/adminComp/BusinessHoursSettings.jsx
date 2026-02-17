import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const BusinessHoursSettings = ({ settings, onSave, saving }) => {
  const [businessHours, setBusinessHours] = useState({});
  const [customClosures, setCustomClosures] = useState([]);
  const [expandedDay, setExpandedDay] = useState("monday");
  const [showClosureForm, setShowClosureForm] = useState(false);
  const [closureForm, setClosureForm] = useState({
    startDate: "",
    endDate: "",
    reason: "",
  });

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const dayLabels = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
  };

  useEffect(() => {
    if (settings && settings.businessHours) {
      setBusinessHours(settings.businessHours);
    }
    if (settings && settings.customClosures) {
      setCustomClosures(settings.customClosures);
    }
  }, [settings]);

  const handleDayToggle = (day) => {
    setBusinessHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        isOpen: !prev[day].isOpen,
      },
    }));
  };

  const handleTimeChange = (day, timeType, value) => {
    setBusinessHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [timeType]: value,
      },
    }));
  };

  const handleAddClosure = () => {
    if (!closureForm.startDate || !closureForm.endDate) {
      return;
    }

    const startDate = new Date(closureForm.startDate);
    const endDate = new Date(closureForm.endDate);

    if (startDate > endDate) {
      return;
    }

    const newClosure = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      reason: closureForm.reason,
      createdAt: new Date().toISOString(),
    };

    setCustomClosures((prev) => [...prev, newClosure]);
    setClosureForm({ startDate: "", endDate: "", reason: "" });
    setShowClosureForm(false);
  };

  const handleRemoveClosure = (index) => {
    setCustomClosures((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave({
      businessHours,
      customClosures,
    });
  };

  const getStatusColor = (isOpen) => {
    return isOpen ? "text-green-400" : "text-red-400";
  };

  const getStatusIcon = (isOpen) => {
    return isOpen ? "✓" : "✕";
  };

  const formatClosureDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="settings-form space-y-6">
      <div className="settings-section bg-white rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Business Hours
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Define when your salon is open or closed
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {days.map((day) => {
            const dayHours = businessHours[day] || {
              isOpen: true,
              openingTime: "09:00",
              closingTime: "18:00",
            };
            const isExpanded = expandedDay === day;

            return (
              <div
                key={day}
                className="border border-gray-200 rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow"
              >
                <div
                  onClick={() => setExpandedDay(isExpanded ? null : day)}
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <span className="font-medium text-gray-900 min-w-24">
                      {dayLabels[day]}
                    </span>
                    <span
                      className={`font-bold ${getStatusColor(dayHours.isOpen)}`}
                    >
                      {getStatusIcon(dayHours.isOpen)}
                    </span>
                    {dayHours.isOpen && (
                      <span className="text-sm text-gray-600">
                        {dayHours.openingTime} - {dayHours.closingTime}
                      </span>
                    )}
                    {!dayHours.isOpen && (
                      <span className="text-sm text-red-500">Closed</span>
                    )}
                  </div>
                  <svg
                    className={`w-5 h-5 text-gray-500 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                  </svg>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-200 px-4 py-4 space-y-4 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700">
                        Open on {dayLabels[day]}
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`relative inline-flex  items-center h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors ${
                          dayHours.isOpen ? "bg-pink-600" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            dayHours.isOpen ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {dayHours.isOpen && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Opening Time
                          </label>
                          <input
                            type="time"
                            value={dayHours.openingTime}
                            onChange={(e) =>
                              handleTimeChange(
                                day,
                                "openingTime",
                                e.target.value,
                              )
                            }
                            className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Closing Time
                          </label>
                          <input
                            type="time"
                            value={dayHours.closingTime}
                            onChange={(e) =>
                              handleTimeChange(
                                day,
                                "closingTime",
                                e.target.value,
                              )
                            }
                            className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                          />
                        </div>
                      </div>
                    )}

                    {!dayHours.isOpen && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-700">
                          This day is marked as closed. No bookings will be
                          accepted.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            <strong>Note:</strong> These business hours will be enforced across
            the entire website. Customers will not be able to book appointments
            outside these hours or on closed days.
          </p>
        </div>
      </div>

      {/* Custom Closures Section */}
      <div className="settings-section bg-white rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Special Closures & Holidays
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Add dates when the salon will be closed (e.g., holidays,
              maintenance)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowClosureForm(!showClosureForm)}
            className="px-4 py-2 text-white rounded-lg text-sm font-medium hover:shadow-md transition-all"
            style={{
              background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
            }}
          >
            {showClosureForm ? "Cancel" : "+ Add Closure"}
          </button>
        </div>

        {showClosureForm && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-4 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={closureForm.startDate}
                  onChange={(e) =>
                    setClosureForm((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={closureForm.endDate}
                  onChange={(e) =>
                    setClosureForm((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason (optional)
              </label>
              <input
                type="text"
                value={closureForm.reason}
                onChange={(e) =>
                  setClosureForm((prev) => ({
                    ...prev,
                    reason: e.target.value,
                  }))
                }
                placeholder="e.g., Eid, New Year, Maintenance"
                className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowClosureForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddClosure}
                className="px-4 py-2 text-white rounded-lg hover:shadow-md transition-all"
                style={{
                  background: `linear-gradient(to right, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                }}
              >
                Add Closure
              </button>
            </div>
          </div>
        )}

        {customClosures.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-gray-600 mb-3">
              {customClosures.length} closure(s) added:
            </p>
            {customClosures.map((closure, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {formatClosureDate(closure.startDate)} to{" "}
                    {formatClosureDate(closure.endDate)}
                  </p>
                  {closure.reason && (
                    <p className="text-xs text-gray-600 mt-1">
                      Reason: {closure.reason}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveClosure(index)}
                  className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {customClosures.length === 0 && !showClosureForm && (
          <p className="text-sm text-gray-600">
            No special closures added yet.
          </p>
        )}

        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-700">
            <strong>Note:</strong> No bookings will be allowed on any of these
            closure dates, regardless of regular business hours.
          </p>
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

export default BusinessHoursSettings;
