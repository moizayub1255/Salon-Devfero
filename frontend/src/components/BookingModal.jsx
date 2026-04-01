import React from "react";

const BookingModal = ({ open, booking, onClose }) => {
  if (!open) return null;

  const b = booking || {};
  const userName = b.userName || b.name || "Guest";
  const staff =
    b.staffName || (b.staff && (b.staff.name || b.staff.staffId)) || "Staff";
  const service = b.serviceName || (b.service && b.service.name) || "Service";
  // Try to get date and time from booking, fallback to start/end if available
  let date = "";
  let time = "";
  // Try all possible fields for date
  if (b.date) {
    date = new Date(b.date).toLocaleDateString();
  } else if (b.start) {
    date = new Date(b.start).toLocaleDateString();
  } else if (b.bookingDate) {
    date = new Date(b.bookingDate).toLocaleDateString();
  }
  // Try all possible fields for time
  if (b.timeSlot) {
    time = b.timeSlot;
  } else if (b.start && b.end) {
    const start = new Date(b.start);
    const end = new Date(b.end);
    time = `${start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } else if (b.bookingTime) {
    time = b.bookingTime;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        minHeight: "100vh",
        minWidth: "100vw",
      }}
    >
      {/* Fullscreen dark overlay - dull background */}
      <div
        className="fixed inset-0"
        style={{
          background: "rgba(0,0,0,0.7)",
          backdropFilter: "blur(2px)",
          zIndex: 49,
        }}
        onClick={onClose}
      />
      {/* Modal content - perfectly centered */}
      <div
        className="relative max-w-lg w-full bg-white rounded-xl shadow-2xl p-6 z-50"
        style={{
          margin: "auto",
          maxHeight: "85vh",
          overflowY: "auto",
          animation: "slideUp 0.3s ease-out",
        }}
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Booking Details</h3>
            <p className="text-sm text-gray-600 mt-1">
              {userName} • {service}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            aria-label="Close"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="border-b border-gray-100 pb-3">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Date
              </div>
              <div className="font-medium text-gray-800 mt-1">
                {date || "—"}
              </div>
            </div>
            <div className="border-b border-gray-100 pb-3">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Time
              </div>
              <div className="font-medium text-gray-800 mt-1">
                {time || "—"}
              </div>
            </div>
          </div>

          <div className="border-b border-gray-100 pb-3">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Customer Name
            </div>
            <div className="font-medium text-gray-800 mt-1">{userName}</div>
            {(b.email || b.phone) && (
              <div className="text-xs text-gray-600 mt-1">
                {b.email && <div>{b.email}</div>}
                {b.phone && <div>{b.phone}</div>}
              </div>
            )}
          </div>

          <div className="border-b border-gray-100 pb-3">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Service
            </div>
            <div className="font-medium text-gray-800 mt-1">{service}</div>
          </div>

          <div className="border-b border-gray-100 pb-3">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Staff Member
            </div>
            <div className="font-medium text-gray-800 mt-1">{staff}</div>
          </div>

          <div className="border-b border-gray-100 pb-3">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Status
            </div>
            <div className="mt-1">
              <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">
                {b.status || "Pending"}
              </span>
            </div>
          </div>

          {b.notes && (
            <div className="border-b border-gray-100 pb-3">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Notes
              </div>
              <div className="text-gray-700 p-3 bg-amber-50 border-l-4 border-amber-300 rounded text-sm whitespace-pre-wrap">
                {b.notes}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
