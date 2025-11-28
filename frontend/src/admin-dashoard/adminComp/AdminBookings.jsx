import React, { useMemo, useState } from "react";

const AdminBookings = ({
  bookings,
  STATUSES,
  onUpdateBookingStatus,
  onDeleteBooking,
  usersById = {},
  services = [],
  staffUsers = [],
  limit = null,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [staffQuery, setStaffQuery] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  const filtered = useMemo(() => {
    let list = (bookings || []).slice();

    const resolveStaffName = (b) => {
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

    // Sort
    if (sortBy === "recent") {
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === "oldest") {
      list.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    return limit ? list.slice(0, limit) : list;
  }, [bookings, staffQuery, serviceQuery, sortBy, limit, services, staffUsers]);

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {limit ? "Recent Bookings" : "Bookings"}
        </h2>
        {!limit && (
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm text-gray-600 mr-2">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 border border-gray-300 rounded-lg text-sm cursor-pointer"
              >
                <option value="recent">Recent</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
            <button
              title="Search bookings"
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
              >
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
            <button className="px-6 py-2 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-lg font-semibold hover:from-rose-500 hover:to-pink-500 transition-all shadow-md hover:shadow-lg cursor-pointer">
              New Booking
            </button>
          </div>
        )}
      </div>

      {!limit && searchOpen && (
        <div className="mb-6 flex gap-2 items-center flex-wrap">
          <input
            placeholder="Search by staff name..."
            value={staffQuery}
            onChange={(e) => setStaffQuery(e.target.value)}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400 flex-1 min-w-xs"
          />
          <input
            placeholder="Search by service name..."
            value={serviceQuery}
            onChange={(e) => setServiceQuery(e.target.value)}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400 flex-1 min-w-xs"
          />
          <button
            onClick={() => {
              setStaffQuery("");
              setServiceQuery("");
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-rose-100 to-pink-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Date & Time
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Customer
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Service
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Staff
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Status
                  </span>
                </th>
                {!limit && (
                  <th className="px-6 py-4 text-center">
                    <span className="text-sm font-semibold text-gray-700">
                      Action
                    </span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={limit ? 5 : 6} className="px-6 py-8 text-center">
                    <p className="text-gray-400">No bookings available</p>
                  </td>
                </tr>
              )}
              {filtered.map((b) => {
                const user =
                  (b.userInfo && b.userInfo) ||
                  (b.userId && usersById[b.userId]) ||
                  null;
                const isGuest = !b.userId || b.guest;

                let displayName = "";
                if (user?.name) {
                  displayName = user.name;
                } else if (b.name) {
                  displayName = b.name;
                } else {
                  displayName = b.userName || b.userId || "";
                }

                const svc = services.find(
                  (s) =>
                    s._id === b.serviceId ||
                    s.key === b.serviceId ||
                    s.id === b.serviceId
                );

                const staff = staffUsers.find(
                  (st) =>
                    st.staffId === b.staffId ||
                    st._id === b.staffId ||
                    st.id === b.staffId
                );

                return (
                  <tr
                    key={b._id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-800">
                        {new Date(b.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {b.timeSlot || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-800">
                        {isGuest ? `Guest: ${displayName}` : displayName}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {user?.email || b.email ? (
                          <div>{user?.email || b.email}</div>
                        ) : null}
                        {user?.phone || b.phone ? (
                          <div>{user?.phone || b.phone}</div>
                        ) : null}
                      </div>
                      {b.notes ? (
                        <div className="text-xs text-gray-700 mt-2 p-2 bg-amber-50 border-l-2 border-amber-300 rounded">
                          <strong>Note:</strong> {b.notes}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-800">
                        {svc?.name || b.serviceName || b.serviceId || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-800">
                        {staff?.name || b.staffName || b.staffId || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {limit ? (
                        <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-rose-50 text-rose-700">
                          {b.status || "Pending"}
                        </span>
                      ) : (
                        <select
                          value={b.status}
                          onChange={(e) =>
                            onUpdateBookingStatus(b._id, e.target.value)
                          }
                          className="border border-gray-300 p-2 rounded-lg text-sm cursor-pointer"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    {!limit && (
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() =>
                            onDeleteBooking && onDeleteBooking(b._id)
                          }
                          className="text-sm font-medium text-red-600 hover:text-white bg-red-50 hover:bg-red-600 px-3 py-1 rounded-lg transition-colors cursor-pointer"
                          aria-label={`Delete booking ${b._id}`}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        {limit ? (
          <span>Showing {filtered.length} recent bookings</span>
        ) : (
          <span>
            Showing {filtered.length} of {bookings?.length || 0} bookings
          </span>
        )}
      </div>
    </section>
  );
};

export default AdminBookings;
