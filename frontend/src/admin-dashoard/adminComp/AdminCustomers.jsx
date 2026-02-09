import React, { useState, useMemo, useEffect } from "react";
import Avatar from "../../components/Avatar";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";
import AddCustomerModal from "./AddCustomerModal";
import EditCustomerModal from "./EditCustomerModal";
import ServiceModal from "./ServiceModal";
import PrebookModal from "./PrebookModal";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const AdminCustomers = ({
  users,
  limit = null,
  onUpdateUserRole,
  onUpdateUserProfile,
  refreshUsers,
  // Optional server-side pagination props
  page: serverPage,
  totalUsers: serverTotalUsers,
  onPageChange,
}) => {
  const toast = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  const filtered = useMemo(() => {
    if (!query || !query.trim()) return users || [];
    const q = query.trim().toLowerCase();
    return (users || []).filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q),
    );
  }, [users, query]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (sortBy === "recent") {
      arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "name") {
      arr.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }
    // Apply limit if specified
    return limit ? arr.slice(0, limit) : arr;
  }, [filtered, sortBy, limit]);

  // Pagination state (client-side paging when `limit` is not provided)
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;
  const totalPages = Math.max(1, Math.ceil((sorted?.length || 0) / PAGE_SIZE));

  // Reset page when sorting/filtering/users change
  useEffect(() => {
    setPage(0);
  }, [sorted.length, sortBy, query, limit]);

  const pageItems = limit
    ? sorted
    : (sorted || []).slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const [expanded, setExpanded] = useState({});
  const [bookingsMap, setBookingsMap] = useState({});
  const [servicesList, setServicesList] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [serviceModal, setServiceModal] = useState({
    open: false,
    user: null,
    booking: null,
    mode: "add",
  });
  const [showPrebookModal, setShowPrebookModal] = useState(false);
  const [prebookUser, setPrebookUser] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [userBookingRequests, setUserBookingRequests] = useState({});

  useEffect(() => {
    const loadServices = async () => {
      try {
        const res = await fetch(`${API_BASE}/services`);
        if (res.ok) {
          const d = await res.json();
          setServicesList((d.data && d.data.services) || []);
        }
      } catch (e) {
        console.warn("Failed to load services", e);
      }
    };
    const loadStaff = async () => {
      try {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const res = await fetch(`${USER_API_BASE}/users?role=Staff`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const d = await res.json();
          setStaffList(d.data?.users || []);
        }
      } catch (e) {
        console.warn("Failed to load staff", e);
      }
    };
    loadServices();
    loadStaff();
  }, []);

  useEffect(() => {
    if (loadingBookings) return; // Skip if already loading
    if (!users || users.length === 0) return;

    const loadAllBookings = async () => {
      setLoadingBookings(true);
      try {
        const newBookingsMap = {};
        const stored = localStorage.getItem("user");
        const token = stored ? JSON.parse(stored).token : null;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        // Fetch bookings with a small delay between requests to prevent rate limiting
        for (const user of users) {
          const id = user._id || user.id;
          try {
            // fetch regular bookings
            const bRes = await fetch(
              `${API_BASE}/bookings?userId=${encodeURIComponent(id)}`,
              { headers },
            );
            const bData = bRes.ok ? await bRes.json() : null;
            const bookings = (bData && bData.data && bData.data.bookings) || [];

            // fetch prebookings and flatten into booking-like entries so they persist in the map
            const pRes = await fetch(
              `${API_BASE}/prebookings?userId=${encodeURIComponent(id)}`,
              { headers },
            );
            const pData = pRes.ok ? await pRes.json() : null;
            const prebookings = (pData && pData.data) || [];
            const preAsBookings = [];
            for (const p of prebookings) {
              const pDate = p.date;
              (p.items || []).forEach((it, idx) => {
                preAsBookings.push({
                  _id: `${p._id}_itm_${idx}`,
                  serviceId: it.serviceId,
                  staffId: it.staffId,
                  date: pDate,
                  timeSlot: it.timeSlot,
                  payment: it.payment || "Not Paid",
                  bookingType: "Prebook",
                  prebookingId: p._id,
                });
              });
            }

            newBookingsMap[id] = [...bookings, ...preAsBookings];

            // Add a small delay between requests to avoid rate limiting
            await new Promise((resolve) => setTimeout(resolve, 100));
          } catch (err) {
            console.error(err);
            newBookingsMap[id] = [];
          }
        }
        setBookingsMap(newBookingsMap);
      } finally {
        setLoadingBookings(false);
      }
    };

    // Debounce the loading to prevent rapid successive calls
    const timer = setTimeout(() => {
      loadAllBookings();
    }, 300);

    return () => clearTimeout(timer);
  }, [users]);

  const formatDate = (d) => {
    if (!d) return "N/A";
    try {
      const dt = new Date(d);
      return dt.toLocaleDateString("en-US");
    } catch (e) {
      return "N/A";
    }
  };

  const fetchBookingsForUser = async (userId) => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // Fetch regular bookings
      const bRes = await fetch(
        `${API_BASE}/bookings?userId=${encodeURIComponent(userId)}`,
        { headers },
      );
      const bData = bRes.ok ? await bRes.json() : null;
      const bookings = (bData && bData.data && bData.data.bookings) || [];

      // Fetch prebookings for this user and flatten items into booking-like objects
      const pRes = await fetch(
        `${API_BASE}/prebookings?userId=${encodeURIComponent(userId)}`,
        { headers },
      );
      const pData = pRes.ok ? await pRes.json() : null;
      const prebookings = (pData && pData.data) || [];

      const preAsBookings = [];
      for (const p of prebookings) {
        const pDate = p.date;
        (p.items || []).forEach((it, idx) => {
          preAsBookings.push({
            _id: `${p._id}_itm_${idx}`,
            serviceId: it.serviceId,
            staffId: it.staffId,
            date: pDate,
            timeSlot: it.timeSlot,
            payment: it.payment || "Not Paid",
            bookingType: "Prebook",
            prebookingId: p._id,
          });
        });
      }

      return [...bookings, ...preAsBookings];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const toggleExpand = async (user) => {
    const id = user._id || user.id;

    // Check if this user's bookings are already being fetched
    if (userBookingRequests[id]) {
      setExpanded((s) => ({ ...s, [id]: !s[id] }));
      return;
    }

    // Mark that we're fetching bookings for this user
    setUserBookingRequests((prev) => ({ ...prev, [id]: true }));
    setExpanded((s) => ({ ...s, [id]: !s[id] }));

    try {
      // Only fetch if we don't already have the data
      if (!bookingsMap[id]) {
        const bookings = await fetchBookingsForUser(id);
        setBookingsMap((m) => ({ ...m, [id]: bookings }));
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      // Mark that the request is complete
      setUserBookingRequests((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    }
  };

  const getServiceName = (serviceId) => {
    if (!serviceId) return "N/A";
    const service = servicesList.find(
      (s) =>
        s.key === serviceId ||
        s._id === serviceId ||
        s.id === serviceId ||
        s.name === serviceId,
    );
    return service ? service.name || service.title || serviceId : serviceId;
  };

  const getStaffName = (staffId) => {
    if (!staffId || staffId === "unassigned") return "N/A";
    const staff = staffList.find(
      (s) => s.staffId === staffId || s._id === staffId || s.id === staffId,
    );
    return staff ? staff.name || staff.email : staffId;
  };

  const getLastActivityDate = (user) => {
    const bookings = bookingsMap[user._id || user.id];
    if (bookings && bookings.length > 0) {
      const sorted = [...bookings].sort(
        (a, b) =>
          new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt),
      );
      return formatDate(sorted[0].date || sorted[0].createdAt);
    }
    return "-";
  };

  return (
    <section className="mb-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          {/* {limit ? "Recent Customers" : "Customers"} */}
        </h2>
        {!limit && (
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm text-gray-600 mr-2">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 border border-gray-300 rounded-lg text-sm cursor-pointer bg-white text-gray-800"
              >
                <option value="recent">Recent</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
            <button
              title="Search customers"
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
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
              }}
            >
              <svg
                className="w-5 h-5 text-white"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
              Add Customer
            </button>
          </div>
        )}
      </div>

      {!limit && searchOpen && (
        <div className="mb-6 flex gap-2">
          <input
            placeholder="Search Here"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white text-gray-800"
          />
          <button
            onClick={() => setQuery("")}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer border border-gray-300"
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
                  background: `linear-gradient(135deg, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                }}
              >
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">Name</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Phone number
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Email
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-white">
                    Last Activity
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr
                  onClick={() => toggleExpand(customer)}
                  className="border-b border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                ></tr>
              ) : (
                pageItems.map((customer) => {
                  const id = customer._id || customer.id;
                  const isOpen = !!expanded[id];
                  const bookings = bookingsMap[id] || [];
                  return (
                    <React.Fragment key={id}>
                      <tr
                        onClick={() => toggleExpand(customer)}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar
                              user={{
                                name: customer.name || "Customer",
                                profileImage: customer.profileImage || null,
                              }}
                              size="sm"
                            />
                            <span className="text-sm font-medium text-gray-800">
                              {customer.name || "N/A"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">
                            {customer.phone || "N/A"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">
                            {customer.email || "N/A"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">
                            {getLastActivityDate(customer)}
                          </span>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="card">
                          <td
                            colSpan={4}
                            className="px-6 py-6 border-t-2 border-gray-200"
                          >
                            <div className="space-y-4 animate-in fade-in duration-300 ease-out">
                              {bookings.length === 0 ? (
                                <div className="text-center py-8">
                                  <p className="text-sm text-gray-600">
                                    No booking history
                                  </p>
                                </div>
                              ) : (
                                <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="bg-gray-100 border-b border-gray-200">
                                        <th className="px-4 py-3 text-left font-semibold text-gray-800">
                                          Service
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-800">
                                          Staff
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-800">
                                          Type
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-800">
                                          Date
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-800">
                                          Payment Status
                                        </th>
                                        <th className="px-4 py-3 text-center font-semibold text-gray-800">
                                          Actions
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                      {bookings.map((b) => (
                                        <tr
                                          key={b._id || b.id}
                                          className="hover:bg-gray-50 transition-colors"
                                        >
                                          <td className="px-4 py-3 text-gray-800">
                                            {getServiceName(
                                              b.serviceId || b.service,
                                            )}
                                          </td>
                                          <td className="px-4 py-3 text-gray-800">
                                            {getStaffName(b.staffId || b.staff)}
                                          </td>
                                          <td className="px-4 py-3">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                                              {b.bookingType || b.type || "N/A"}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-gray-600">
                                            {formatDate(b.date || b.createdAt)}
                                          </td>
                                          <td className="px-4 py-3">
                                            <span
                                              className={`px-3 py-1 rounded text-xs font-medium inline-block ${
                                                b.payment === "Cash"
                                                  ? "bg-green-100 text-green-800"
                                                  : b.payment ===
                                                      "Bank Transfer"
                                                    ? "bg-green-100 text-green-800"
                                                    : b.payment === "Not Paid"
                                                      ? "bg-red-100 text-red-800"
                                                      : "bg-gray-100 text-gray-800"
                                              }`}
                                            >
                                              {b.payment || "N/A"}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-center">
                                            <div className="flex items-center justify-center gap-3">
                                              {b.payment === "Not Paid" ? (
                                                <svg
                                                  title="Payment not paid"
                                                  className="w-5 h-5 text-red-500"
                                                  viewBox="0 0 24 24"
                                                  fill="currentColor"
                                                >
                                                  <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
                                                </svg>
                                              ) : (
                                                (b.isPrebook ||
                                                  (b.status &&
                                                    String(b.status)
                                                      .toLowerCase()
                                                      .includes("pre")) ||
                                                  (b.paymentStatus &&
                                                    String(b.paymentStatus)
                                                      .toLowerCase()
                                                      .includes(
                                                        "pending",
                                                      ))) && (
                                                  <svg
                                                    title="Payment pending"
                                                    className="w-5 h-5 text-amber-500"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                  >
                                                    <path
                                                      d="M12 9v4"
                                                      stroke="currentColor"
                                                      strokeWidth="2"
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                    />
                                                    <path
                                                      d="M12 17h.01"
                                                      stroke="currentColor"
                                                      strokeWidth="2"
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                    />
                                                  </svg>
                                                )
                                              )}
                                              <button
                                                title="Edit service record"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setServiceModal({
                                                    open: true,
                                                    user: customer,
                                                    booking: b,
                                                    mode: "edit",
                                                  });
                                                }}
                                                className="p-2 rounded-md hover:bg-blue-100 transition-colors"
                                              >
                                                <svg
                                                  className="w-4 h-4 text-blue-600"
                                                  viewBox="0 0 24 24"
                                                  fill="none"
                                                >
                                                  <path
                                                    d="M15.232 5.232l3.536 3.536M4 20h4.586a1 1 0 00.707-.293l9.414-9.414a1 1 0 000-1.414l-3.586-3.586a1 1 0 00-1.414 0L4.293 14.293A1 1 0 004 15v4z"
                                                    stroke="currentColor"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                  />
                                                </svg>
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}

                              <div className="flex gap-3 justify-center pt-2 flex-wrap">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setServiceModal({
                                      open: true,
                                      user: customer,
                                      booking: null,
                                      mode: "add",
                                    });
                                  }}
                                  className="px-4 py-2 text-white rounded-lg font-medium flex items-center gap-2"
                                  style={{
                                    background: `linear-gradient(135deg, ${THEME.SECONDARY_LIGHT}, ${THEME.SECONDARY})`,
                                  }}
                                >
                                  <svg
                                    className="w-5 h-5"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                  >
                                    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                                  </svg>
                                  Add Service
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditCustomer(customer);
                                  }}
                                  className="px-4 py-2 border-2 text-gray-800 rounded-lg font-medium flex items-center gap-2 hover:shadow-md transition-all"
                                  style={{
                                    borderColor: THEME.SECONDARY_LIGHT,
                                    color: THEME.SECONDARY,
                                  }}
                                >
                                  <svg
                                    className="w-5 h-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M15.232 5.232l3.536 3.536M4 20h4.586a1 1 0 00.707-.293l9.414-9.414a1 1 0 000-1.414l-3.586-3.586a1 1 0 00-1.414 0L4.293 14.293A1 1 0 004 15v4z"
                                      stroke="currentColor"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  Edit Customer
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPrebookUser(customer);
                                    setShowPrebookModal(true);
                                  }}
                                  className="px-4 py-2 border-2 text-gray-800 rounded-lg font-medium flex items-center gap-2 hover:shadow-md transition-all"
                                  style={{
                                    borderColor: THEME.SECONDARY_LIGHT,
                                    color: THEME.SECONDARY,
                                  }}
                                >
                                  <svg
                                    className="w-5 h-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M8 7V3m8 4V3m-9 8h14V5H7v10zm0 2h14v8H7v-8z"
                                      stroke="currentColor"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  Pre Book
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination controls: prefer server-side controls when parent provides totals */}
      {!limit && serverTotalUsers && typeof onPageChange === "function" ? (
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(Math.max(1, (serverPage || 1) - 1))}
              disabled={(serverPage || 1) <= 1}
              className={`px-3 py-1 rounded-lg border ${
                (serverPage || 1) <= 1
                  ? "bg-card-alt text-gray-400 cursor-not-allowed"
                  : "bg-transparent hover:brightness-95"
              }`}
            >
              Previous
            </button>
            <button
              onClick={() =>
                onPageChange(
                  Math.min(
                    Math.ceil((serverTotalUsers || 0) / PAGE_SIZE),
                    (serverPage || 1) + 1,
                  ),
                )
              }
              disabled={
                (serverPage || 1) >=
                Math.ceil((serverTotalUsers || 0) / PAGE_SIZE)
              }
              className={`px-3 py-1 rounded-lg border ${
                (serverPage || 1) >=
                Math.ceil((serverTotalUsers || 0) / PAGE_SIZE)
                  ? "bg-card-alt text-gray-400 cursor-not-allowed"
                  : "bg-transparent hover:brightness-95"
              }`}
            >
              Next
            </button>
          </div>
          <div className="text-sm text-gray-600">
            Page {serverPage || 1} of{" "}
            {Math.max(1, Math.ceil((serverTotalUsers || 0) / PAGE_SIZE))}
          </div>
        </div>
      ) : (
        !limit &&
        sorted.length > PAGE_SIZE && (
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page <= 0}
                className={`px-3 py-1 rounded-lg border ${
                  page <= 0
                    ? "bg-card-alt text-gray-400 cursor-not-allowed"
                    : "bg-transparent hover:brightness-95"
                } `}
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className={`px-3 py-1 rounded-lg border ${
                  page >= totalPages - 1
                    ? "bg-card-alt text-gray-400 cursor-not-allowed"
                    : "bg-transparent hover:brightness-95"
                } `}
              >
                Next
              </button>
            </div>
            <div className="text-sm text-gray-600">
              Page {page + 1} of {totalPages}
            </div>
          </div>
        )
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <AddCustomerModal
          onClose={() => setShowAddModal(false)}
          onCreated={async (newUser) => {
            setShowAddModal(false);
            if (newUser) {
              const id = newUser._id || newUser.id;
              const bookings = await fetchBookingsForUser(id);
              setBookingsMap((m) => ({ ...m, [id]: bookings }));
            }
            if (refreshUsers) refreshUsers();
          }}
        />
      )}

      {/* Edit Customer Modal */}
      {editCustomer && (
        <EditCustomerModal
          user={editCustomer}
          onClose={() => setEditCustomer(null)}
          onSaved={async () => {
            setEditCustomer(null);
            const id = editCustomer._id || editCustomer.id;
            const bookings = await fetchBookingsForUser(id);
            setBookingsMap((m) => ({ ...m, [id]: bookings }));
            if (refreshUsers) refreshUsers();
          }}
        />
      )}

      {/* Service Modal (add / prebook / edit) */}
      {serviceModal.open && (
        <ServiceModal
          mode={serviceModal.mode}
          user={serviceModal.user}
          booking={serviceModal.booking}
          onClose={() =>
            setServiceModal({
              open: false,
              user: null,
              booking: null,
              mode: "add",
            })
          }
          onSaved={async () => {
            setServiceModal({
              open: false,
              user: null,
              booking: null,
              mode: "add",
            });
            if (serviceModal.user) {
              const id = serviceModal.user._id || serviceModal.user.id;
              const bookings = await fetchBookingsForUser(id);
              setBookingsMap((m) => ({ ...m, [id]: bookings }));
            }
            if (refreshUsers) refreshUsers();
          }}
        />
      )}

      {/* Prebook Modal (new separate flow) */}
      {showPrebookModal && prebookUser && (
        <PrebookModal
          user={prebookUser}
          servicesList={servicesList}
          staffList={staffList}
          onClose={() => {
            setShowPrebookModal(false);
            setPrebookUser(null);
          }}
          onSaved={async (created) => {
            setShowPrebookModal(false);
            const id = prebookUser._id || prebookUser.id;
            const bookings = await fetchBookingsForUser(id);
            setBookingsMap((m) => ({ ...m, [id]: bookings }));
            if (refreshUsers) refreshUsers();
            setPrebookUser(null);
          }}
        />
      )}

      <div className="mt-4 text-sm text-gray-600">
        {limit ? (
          <span>Showing {sorted.length} recent customers</span>
        ) : (
          <span>
            {sorted.length === 0
              ? "Showing 0 of 0 customers"
              : `Showing ${page * PAGE_SIZE + 1} - ${Math.min(
                  (page + 1) * PAGE_SIZE,
                  sorted.length,
                )} of ${sorted.length} customers`}
          </span>
        )}
      </div>
    </section>
  );
};

export default AdminCustomers;
