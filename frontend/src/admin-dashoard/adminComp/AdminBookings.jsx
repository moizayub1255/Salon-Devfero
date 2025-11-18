import React from "react";

const AdminBookings = ({
  bookings,
  STATUSES,
  onUpdateBookingStatus,
  onDeleteBooking, // new prop for deleting bookings
  usersById = {},
  services = [],
  staffUsers = [],
}) => {
  return (
    <section className="mb-8">
      {/* <h2 className="text-2xl font-bold mb-4">Bookings</h2> */}
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">Date</th>
              <th className="border px-2 py-1">Customer</th>
              <th className="border px-2 py-1">Service</th>
              <th className="border px-2 py-1">Staff</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Delete</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-gray-400">
                  No bookings
                </td>
              </tr>
            )}
            {bookings.map((b) => {
              const user =
                (b.userInfo && b.userInfo) ||
                (b.userId && usersById[b.userId]) ||
                null;
              const isGuest = !b.userId || b.guest;

              // Extract guest or user name from the booking.name field (set by backend)
              let displayName = "";
              if (user?.name) {
                displayName = user.name;
              } else if (b.name) {
                displayName = b.name;
              } else {
                displayName = b.userName || b.userId || "";
              }

              // service name lookup (match by _id, key, or id)
              const svc = services.find(
                (s) =>
                  s._id === b.serviceId ||
                  s.key === b.serviceId ||
                  s.id === b.serviceId
              );

              // staff name lookup
              const staff = staffUsers.find(
                (st) =>
                  st.staffId === b.staffId ||
                  st._id === b.staffId ||
                  st.id === b.staffId
              );

              return (
                <tr key={b._id}>
                  <td className="border px-2 py-1">
                    {new Date(b.date).toLocaleDateString()} {b.timeSlot}
                  </td>
                  <td className="border px-2 py-1">
                    <div className="font-medium">
                      {isGuest ? `Guest: ${displayName}` : displayName}
                    </div>
                    <div className="text-xs text-gray-600">
                      {user?.email || b.email ? (
                        <div>Email: {user?.email || b.email}</div>
                      ) : null}
                      {user?.phone || b.phone ? (
                        <div>Phone: {user?.phone || b.phone}</div>
                      ) : null}
                    </div>
                    {b.notes ? (
                      <div className="text-xs text-gray-700 mt-2 p-1 bg-yellow-50 border-l-2 border-yellow-300">
                        <strong>Note:</strong> {b.notes}
                      </div>
                    ) : null}
                  </td>
                  <td className="border px-2 py-1">
                    {svc?.name || b.serviceName || b.serviceId}
                  </td>
                  <td className="border px-2 py-1">
                    {staff?.name || b.staffName || b.staffId}
                  </td>
                  <td className="border px-2 py-1">
                    <select
                      value={b.status}
                      onChange={(e) =>
                        onUpdateBookingStatus(b._id, e.target.value)
                      }
                      className="border p-1 rounded"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => onDeleteBooking && onDeleteBooking(b._id)}
                      className="text-sm text-red-600 bg-red-50 hover:bg-red-100 px-2 py-1 rounded"
                      aria-label={`Delete booking ${b._id}`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default AdminBookings;
