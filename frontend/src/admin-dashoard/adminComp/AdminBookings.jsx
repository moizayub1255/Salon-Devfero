import React, { useMemo, useState } from "react";

const AdminBookings = ({
  bookings,
  STATUSES,
  onUpdateBookingStatus,
  onDeleteBooking, // new prop for deleting bookings
  usersById = {},
  services = [],
  staffUsers = [],
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [staffQuery, setStaffQuery] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");

  const filtered = useMemo(() => {
    let list = (bookings || []).slice();

    // Helper to resolve names from provided props
    const resolveStaffName = (b) => {
      // prefer b.staffName, then try to find in staffUsers by staffId/_id/id, then usersById fallback
      if (b.staffName) return b.staffName;
      const st = staffUsers.find(
        (s) =>
          String(s.staffId) === String(b.staffId) ||
          String(s._id) === String(b.staffId) ||
          String(s.id) === String(b.staffId)
      );
      if (st) return st.name || st.fullName || st.displayName || "";
      return "";
    };

    const resolveServiceName = (b) => {
      if (b.serviceName) return b.serviceName;
      const sv = services.find(
        (s) =>
          String(s._id) === String(b.serviceId) ||
          String(s.key) === String(b.serviceId) ||
          String(s.id) === String(b.serviceId)
      );
      if (sv) return sv.name || sv.key || "";
      return "";
    };

    if (staffQuery && staffQuery.trim()) {
      const q = staffQuery.trim().toLowerCase();
      list = list.filter((b) => {
        const staffName = (resolveStaffName(b) || "").toString().toLowerCase();
        return (
          staffName.includes(q) ||
          (b.staffId || "").toString().toLowerCase().includes(q)
        );
      });
    }

    if (serviceQuery && serviceQuery.trim()) {
      const q = serviceQuery.trim().toLowerCase();
      list = list.filter((b) => {
        const serviceName = (resolveServiceName(b) || "")
          .toString()
          .toLowerCase();
        return (
          serviceName.includes(q) ||
          (b.serviceId || "").toString().toLowerCase().includes(q)
        );
      });
    }

    return list;
  }, [bookings, staffQuery, serviceQuery]);
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Bookings</h2>
        <div>
          <button
            title="Search bookings"
            onClick={() => setSearchOpen((s) => !s)}
            className="p-2 rounded hover:bg-gray-100"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 21l-4.35-4.35"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="11"
                cy="11"
                r="6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="mb-4 flex gap-2 items-center">
          <input
            placeholder="Search by staff name"
            value={staffQuery}
            onChange={(e) => setStaffQuery(e.target.value)}
            className="border p-2 rounded w-64"
          />
          <input
            placeholder="Search by service name"
            value={serviceQuery}
            onChange={(e) => setServiceQuery(e.target.value)}
            className="border p-2 rounded w-64"
          />
          <button
            onClick={() => {
              setStaffQuery("");
              setServiceQuery("");
            }}
            className="px-3 py-2 bg-gray-200 rounded"
          >
            Clear
          </button>
        </div>
      )}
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
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-gray-400">
                  No bookings
                </td>
              </tr>
            )}
            {filtered.map((b) => {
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
