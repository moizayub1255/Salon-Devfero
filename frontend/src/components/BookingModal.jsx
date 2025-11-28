import React from "react";

const BookingModal = ({ open, booking, onClose }) => {
  if (!open) return null;

  const b = booking || {};
  const userName = b.userName || b.name || "Guest";
  const staff =
    b.staffName ||
    b.staffId ||
    (b.staff && (b.staff.name || b.staff.staffId)) ||
    "Staff";
  const service =
    b.serviceName || (b.service && b.service.name) || b.serviceId || "Service";
  const date = b.date ? new Date(b.date).toLocaleDateString() : "";
  const time = b.timeSlot || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black opacity-40" onClick={onClose} />
      <div className="relative max-w-lg w-full bg-white rounded-lg shadow-lg p-6 z-10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold">Booking Details</h3>
            <p className="text-sm text-gray-600">
              {userName} • {service}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-xs text-gray-500">Date</div>
            <div className="font-medium">{date}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Time</div>
            <div className="font-medium">{time}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Staff</div>
            <div className="font-medium">{staff}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Status</div>
            <div className="font-medium">{b.status || "-"}</div>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs text-gray-500">Customer</div>
          <div className="font-medium">{userName}</div>
          {b.email ? (
            <div className="text-sm text-gray-600">{b.email}</div>
          ) : null}
          {b.phone ? (
            <div className="text-sm text-gray-600">{b.phone}</div>
          ) : null}
        </div>

        {b.notes ? (
          <div className="mt-3">
            <div className="text-xs text-gray-500">Notes</div>
            <div className="text-sm text-gray-700 whitespace-pre-wrap">
              {b.notes}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
