import React, { useMemo, useState } from "react";
import Avatar from "../../components/Avatar";
import CreateBookingModal from "./CreateBookingModal";
import { THEME } from "../../config/theme";

const AdminBookings = ({
  bookings,
  STATUSES,
  onUpdateBookingStatus,
  onDeleteBooking,
  usersById = {},
  services = [],
  staffUsers = [],
  limit = null,
  onBookingCreated,
  users = [],
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [staffQuery, setStaffQuery] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [currentPage, setCurrentPage] = useState(1);
  const [createBookingOpen, setCreateBookingOpen] = useState(false);
  const itemsPerPage = 10;

  const filtered = useMemo(() => {
    let list = (bookings || []).slice();

    // Helper: determine booking start timestamp using date + timeSlot when possible
    const bookingStartTs = (b) => {
      try {
        if (!b) return 0;
        const d = new Date(b.date);
        if (isNaN(d)) return 0;
        const ds = d.toDateString();
        const rawTs = b.timeSlot || "";
        const tsPart = String(rawTs).split("-")[0].trim();
        if (!tsPart) return d.getTime();
        const dt = new Date(`${ds} ${tsPart}`);
        if (isNaN(dt)) return d.getTime();
        return dt.getTime();
      } catch (e) {
        return new Date(b.date).getTime() || 0;
      }
    };

    const resolveStaffName = (b) => {
      if (b.staffName) return b.staffName;
      const st = staffUsers.find(
        (s) =>
          String(s.staffId) === String(b.staffId) ||
          String(s._id) === String(b.staffId) ||
          String(s.id) === String(b.staffId),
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
          String(s.id) === String(b.serviceId),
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

    // Sort using booking start timestamp (date + timeSlot) for correct ordering
    if (sortBy === "recent") {
      list.sort((a, b) => bookingStartTs(b) - bookingStartTs(a));
    } else if (sortBy === "oldest") {
      list.sort((a, b) => bookingStartTs(a) - bookingStartTs(b));
    }

    // Apply limit if specified (for Recent Bookings section)
    if (limit) {
      return list.slice(0, limit);
    }

    return list;
  }, [bookings, staffQuery, serviceQuery, sortBy, limit, services, staffUsers]);

  // Pagination calculations (only for full bookings list, not limited view)
  const paginatedItems = useMemo(() => {
    if (limit) return filtered;
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filtered.slice(startIndex, startIndex + itemsPerPage);
  }, [filtered, currentPage, limit, itemsPerPage]);

  const totalPages = limit ? 1 : Math.ceil(filtered.length / itemsPerPage);

  // Reset to page 1 when filters change
  const handleFilterChange = (callback) => {
    setCurrentPage(1);
    callback();
  };

  const handleBookingCreated = (newBooking) => {
    onBookingCreated && onBookingCreated(newBooking);
  };

  return (
    <section className="mb-4">
      <CreateBookingModal
        open={createBookingOpen}
        onClose={() => setCreateBookingOpen(false)}
        services={services}
        staffUsers={staffUsers}
        users={users}
        onBookingCreated={handleBookingCreated}
      />
      <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-800">
          {limit ? "Recent Bookings" : "Bookings"}
        </h2>
        {!limit && (
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <label className="text-sm text-gray-600 mr-2">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) =>
                  handleFilterChange(() => setSortBy(e.target.value))
                }
                className="p-2 border border-gray-300 rounded-lg text-sm cursor-pointer bg-white text-gray-800"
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
            <button
              onClick={() => setCreateBookingOpen(true)}
              className="px-6 py-2 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
              }}
            >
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
            onChange={(e) =>
              handleFilterChange(() => setStaffQuery(e.target.value))
            }
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 flex-1 min-w-xs bg-white text-gray-800"
          />
          <input
            placeholder="Search by service name..."
            value={serviceQuery}
            onChange={(e) =>
              handleFilterChange(() => setServiceQuery(e.target.value))
            }
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 flex-1 min-w-xs bg-white text-gray-800"
          />
          <button
            onClick={() =>
              handleFilterChange(() => {
                setStaffQuery("");
                setServiceQuery("");
              })
            }
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer whitespace-nowrap border border-gray-300"
          >
            Clear
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr
                className="border-b border-gray-200"
                style={{
                  background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                }}
              >
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Date & Time
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Customer
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Service
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Staff
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Status
                  </span>
                </th>
                {/* {!limit && (
                  <th className="px-6 py-4 text-center">
                    <span className="text-sm font-semibold text-white">
                      Action
                    </span>
                  </th>
                )} */}
              </tr>
            </thead>
            <tbody>
              {paginatedItems.length === 0 && (
                <tr>
                  <td colSpan={limit ? 5 : 6} className="px-6 py-8 text-center">
                    <p className="text-gray-400">No bookings available</p>
                  </td>
                </tr>
              )}
              {paginatedItems.map((b) => {
                const user =
                  (b.userInfo && b.userInfo) ||
                  (b.userId && usersById[b.userId]) ||
                  null;

                // Display name: prefer resolved user name, then booking name, then a safe Guest fallback
                const displayName =
                  user?.name || b.name || b.userName || b.userId || "Guest";

                const svc = services.find(
                  (s) =>
                    s._id === b.serviceId ||
                    s.key === b.serviceId ||
                    s.id === b.serviceId,
                );

                const staff = staffUsers.find(
                  (st) =>
                    st.staffId === b.staffId ||
                    st._id === b.staffId ||
                    st.id === b.staffId,
                );

                return (
                  <tr
                    key={b._id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-800">
                        {new Date(b.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-600">
                        {b.timeSlot || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          user={{
                            name: displayName,
                            profileImage: user?.profileImage || null,
                          }}
                          size="sm"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-800">
                            {displayName}
                          </div>
                          <div className="text-xs text-gray-600 mt-1">
                            {user?.email || b.email ? (
                              <div>{user?.email || b.email}</div>
                            ) : null}
                            {user?.phone || b.phone ? (
                              <div>{user?.phone || b.phone}</div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      {b.notes ? (
                        <div className="text-xs text-amber-700 mt-2 p-2 bg-amber-100 border-l-2 border-amber-600 rounded">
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
                        <span
                          className="inline-block px-3 py-1 text-xs font-medium rounded-full text-white"
                          style={{
                            background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                          }}
                        >
                          {b.status || "Pending"}
                        </span>
                      ) : (
                        <select
                          value={b.status}
                          onChange={(e) =>
                            onUpdateBookingStatus(b._id, e.target.value)
                          }
                          className="border border-gray-300 bg-white text-gray-800 p-2 rounded-lg text-sm cursor-pointer focus:ring-2 focus:ring-pink-400"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    {/* {!limit && (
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
                    )} */}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between flex-wrap gap-4">
        <div className="text-sm text-gray-600">
          {limit ? (
            <span>Showing {paginatedItems.length} recent bookings</span>
          ) : (
            <span>
              Showing {(currentPage - 1) * itemsPerPage + 1}-
              {Math.min(currentPage * itemsPerPage, filtered.length)} of{" "}
              {filtered.length} bookings
            </span>
          )}
        </div>

        {!limit && totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
            >
              ◀ Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? "text-white"
                        : "border border-gray-300 text-gray-700 hover:bg-gray-100 bg-white"
                    }`}
                    style={
                      currentPage === page
                        ? {
                            background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                          }
                        : {}
                    }
                  >
                    {page}
                  </button>
                ),
              )}
            </div>

            <button
              onClick={() =>
                setCurrentPage(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
            >
              Next ▶
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminBookings;
