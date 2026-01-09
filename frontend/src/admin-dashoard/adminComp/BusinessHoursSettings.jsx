import React, { useState, useEffect } from "react";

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
      <div className="settings-section bg-slate-800/50 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">Business Hours</h3>
            <p className="text-sm text-slate-400 mt-1">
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
                className="border border-slate-700 rounded-lg overflow-hidden bg-slate-700/30 hover:bg-slate-700/50 transition-colors"
              >
                <div
                  onClick={() => setExpandedDay(isExpanded ? null : day)}
                  className="flex items-center justify-between px-4 py-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <span className="font-medium text-white min-w-24">
                      {dayLabels[day]}
                    </span>
                    <span
                      className={`font-bold ${getStatusColor(dayHours.isOpen)}`}
                    >
                      {getStatusIcon(dayHours.isOpen)}
                    </span>
                    {dayHours.isOpen && (
                      <span className="text-sm text-slate-400">
                        {dayHours.openingTime} - {dayHours.closingTime}
                      </span>
                    )}
                    {!dayHours.isOpen && (
                      <span className="text-sm text-red-400">Closed</span>
                    )}
                  </div>
                  <svg
                    className={`w-5 h-5 text-slate-400 transition-transform ${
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
                  <div className="border-t border-slate-600 px-4 py-4 space-y-4 bg-slate-700/20">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-slate-300">
                        Open on {dayLabels[day]}
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors ${
                          dayHours.isOpen ? "bg-green-600" : "bg-slate-600"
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
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Opening Time
                          </label>
                          <input
                            type="time"
                            value={dayHours.openingTime}
                            onChange={(e) =>
                              handleTimeChange(
                                day,
                                "openingTime",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            Closing Time
                          </label>
                          <input
                            type="time"
                            value={dayHours.closingTime}
                            onChange={(e) =>
                              handleTimeChange(
                                day,
                                "closingTime",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                      </div>
                    )}

                    {!dayHours.isOpen && (
                      <div className="p-3 bg-red-600/20 border border-red-600/30 rounded-lg">
                        <p className="text-sm text-red-300">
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
        <div className="mt-6 p-4 bg-blue-600/10 border border-blue-600/30 rounded-lg">
          <p className="text-sm text-blue-300">
            <strong>Note:</strong> These business hours will be enforced across
            the entire website. Customers will not be able to book appointments
            outside these hours or on closed days.
          </p>
        </div>
      </div>

      {/* Custom Closures Section */}
      <div className="settings-section bg-slate-800/50 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Special Closures & Holidays
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Add dates when the salon will be closed (e.g., holidays,
              maintenance)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowClosureForm(!showClosureForm)}
            className="px-4 py-2 text-white rounded-lg text-sm font-medium hover:shadow-md transition-all"
            style={{
              background: "linear-gradient(to right, #E993AE, #D43365)",
            }}
          >
            {showClosureForm ? "Cancel" : "+ Add Closure"}
          </button>
        </div>

        {showClosureForm && (
          <div className="bg-slate-700/30 rounded-lg p-4 mb-6 space-y-4 border border-slate-600">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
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
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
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
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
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
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowClosureForm(false)}
                className="px-4 py-2 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddClosure}
                className="px-4 py-2 text-white rounded-lg hover:shadow-md transition-all"
                style={{
                  background: "linear-gradient(to right, #E993AE, #D43365)",
                }}
              >
                Add Closure
              </button>
            </div>
          </div>
        )}

        {customClosures.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-slate-400 mb-3">
              {customClosures.length} closure(s) added:
            </p>
            {customClosures.map((closure, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-slate-700/30 border border-slate-600 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-white">
                    {formatClosureDate(closure.startDate)} to{" "}
                    {formatClosureDate(closure.endDate)}
                  </p>
                  {closure.reason && (
                    <p className="text-xs text-slate-400 mt-1">
                      Reason: {closure.reason}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveClosure(index)}
                  className="px-3 py-1 text-red-400 hover:bg-red-600/20 rounded-lg transition-colors text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {customClosures.length === 0 && !showClosureForm && (
          <p className="text-sm text-slate-400">
            No special closures added yet.
          </p>
        )}

        <div className="mt-4 p-4 bg-amber-600/10 border border-amber-600/30 rounded-lg">
          <p className="text-sm text-amber-300">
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

export default BusinessHoursSettings;
