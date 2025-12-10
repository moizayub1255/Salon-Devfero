import React, { useState, useMemo, useEffect } from "react";
import Avatar from "../../components/Avatar";
import { useToast } from "../../components/Toast";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const AdminCustomers = ({
  users,
  limit = null,
  onUpdateUserRole,
  onUpdateUserProfile,
  refreshUsers,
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
        (u.phone || "").toLowerCase().includes(q)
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
    const loadAllBookings = async () => {
      if (!users || users.length === 0) return;
      const newBookingsMap = {};
      for (const user of users) {
        const id = user._id || user.id;
        try {
          const stored = localStorage.getItem("user");
          const token = stored ? JSON.parse(stored).token : null;
          const res = await fetch(
            `${API_BASE}/bookings?userId=${encodeURIComponent(id)}`,
            {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
          );
          if (res.ok) {
            const data = await res.json();
            newBookingsMap[id] =
              (data && data.data && data.data.bookings) || [];
          }
        } catch (err) {
          console.error(err);
        }
      }
      setBookingsMap(newBookingsMap);
    };
    loadAllBookings();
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
      const res = await fetch(
        `${API_BASE}/bookings?userId=${encodeURIComponent(userId)}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (!res.ok) return [];
      const data = await res.json();
      return (data && data.data && data.data.bookings) || [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const toggleExpand = async (user) => {
    const id = user._id || user.id;
    setExpanded((s) => ({ ...s, [id]: !s[id] }));
    const bookings = await fetchBookingsForUser(id);
    setBookingsMap((m) => ({ ...m, [id]: bookings }));
  };

  const getServiceName = (serviceId) => {
    if (!serviceId) return "N/A";
    const service = servicesList.find(
      (s) =>
        s.key === serviceId ||
        s._id === serviceId ||
        s.id === serviceId ||
        s.name === serviceId
    );
    return service ? service.name || service.title || serviceId : serviceId;
  };

  const getStaffName = (staffId) => {
    if (!staffId || staffId === "unassigned") return "N/A";
    const staff = staffList.find(
      (s) => s.staffId === staffId || s._id === staffId || s.id === staffId
    );
    return staff ? staff.name || staff.email : staffId;
  };

  const getLastActivityDate = (user) => {
    const bookings = bookingsMap[user._id || user.id];
    if (bookings && bookings.length > 0) {
      const sorted = [...bookings].sort(
        (a, b) =>
          new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
      );
      return formatDate(sorted[0].date || sorted[0].createdAt);
    }
    return "-";
  };

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {limit ? "Recent Customers" : "Customers"}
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
              className="px-6 py-2 bg-[#732E9B] border-2 border-purple-300 text-white rounded-lg font-semibold  transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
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
            className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
          <button
            onClick={() => setQuery("")}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-purple-100 to-purple-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Name
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Phone number
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Email
                  </span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-sm font-semibold text-gray-700">
                    Last Activity
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    <p className="text-gray-400">No customers found</p>
                  </td>
                </tr>
              ) : (
                sorted.map((customer) => {
                  const id = customer._id || customer.id;
                  const isOpen = !!expanded[id];
                  const bookings = bookingsMap[id] || [];
                  return (
                    <React.Fragment key={id}>
                      <tr
                        onClick={() => toggleExpand(customer)}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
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
                        <tr className="bg-white">
                          <td
                            colSpan={4}
                            className="px-6 py-6 border-t-2 border-gray-200"
                          >
                            <div className="space-y-4 animate-in fade-in duration-300 ease-out">
                              {bookings.length === 0 ? (
                                <div className="text-center py-8">
                                  <p className="text-sm text-gray-500">
                                    No booking history
                                  </p>
                                </div>
                              ) : (
                                <div className="overflow-x-auto rounded-lg border border-gray-200 bg-gray-50">
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="bg-gradient-to-r from-gray-100 to-gray-200 border-b border-gray-200">
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                          Service
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                          Staff
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                          Type
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                          Date
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                          Payment Status
                                        </th>
                                        <th className="px-4 py-3 text-center font-semibold text-gray-700">
                                          Actions
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                      {bookings.map((b) => (
                                        <tr
                                          key={b._id || b.id}
                                          className="hover:bg-gray-100 transition-colors"
                                        >
                                          <td className="px-4 py-3 text-gray-800">
                                            {getServiceName(
                                              b.serviceId || b.service
                                            )}
                                          </td>
                                          <td className="px-4 py-3 text-gray-800">
                                            {getStaffName(b.staffId || b.staff)}
                                          </td>
                                          <td className="px-4 py-3">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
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
                                                  ? "bg-green-100 text-green-700"
                                                  : b.payment ===
                                                    "Bank Transfer"
                                                  ? "bg-green-100 text-green-700"
                                                  : b.payment === "Not Paid"
                                                  ? "bg-red-100 text-red-700"
                                                  : "bg-gray-100 text-gray-700"
                                              }`}
                                            >
                                              {b.payment || "N/A"}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-center">
                                            <div className="flex items-center justify-center gap-3">
                                              {b.payment === "Not Done" ? (
                                                <svg
                                                  title="Payment not done"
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
                                                        "pending"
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
                                  className="px-4 py-2 bg-white border-2 border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-purple-300 transition-colors font-medium flex items-center gap-2"
                                >
                                  <svg
                                    className="w-5 h-5 text-[#732E9B]"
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
                                  className="px-4 py-2 bg-white border-2 border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-purple-300 transition-colors font-medium flex items-center gap-2"
                                >
                                  <svg
                                    className="w-5 h-5 text-[#732E9B]"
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
                                    setServiceModal({
                                      open: true,
                                      user: customer,
                                      booking: null,
                                      mode: "prebook",
                                    });
                                  }}
                                  className="px-4 py-2 bg-white border-2 border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-purple-300 transition-colors font-medium flex items-center gap-2"
                                >
                                  <svg
                                    className="w-5 h-5 text-[#732E9B]"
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

      <div className="mt-4 text-sm text-gray-600">
        {limit ? (
          <span>Showing {sorted.length} recent customers</span>
        ) : (
          <span>
            Showing {sorted.length} of {users?.length || 0} customers
          </span>
        )}
      </div>
    </section>
  );
};

// --- Modal Components ---
const AddCustomerModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    staff: "",
    payment: "Cash",
    type: "Walkin",
  });
  const [loading, setLoading] = useState(false);
  const [staffList, setStaffList] = useState([]);
  const toast = useToast();

  useEffect(() => {
    const loadStaff = async () => {
      try {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const res = await fetch(`${USER_API_BASE}/users?role=Staff`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const d = await res.json();
        setStaffList(d.data?.users || []);
      } catch (e) {
        console.warn("Failed to load staff", e);
      }
    };
    loadStaff();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email)
      return toast.push("Name and email are required", "error");
    setLoading(true);
    try {
      // Create a new user (admin creating customer)
      const password = Math.random().toString(36).slice(-8) + "A1!"; // temporary password
      const formData = {
        name: form.name,
        email: form.email,
        phone: form.phone || "",
        password,
      };

      const res = await fetch(`${USER_API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.push(data.message || "Failed to create user", "error");
        setLoading(false);
        return;
      }
      const newUser = data.user || data.data || {};
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;

      // Optionally create booking if service provided
      if (form.service) {
        try {
          const bookingPayload = {
            userId: newUser._id || newUser.id || newUser.userId,
            serviceId: form.service,
            staffId: form.staff || null,
            date: new Date().toISOString().split("T")[0],
            timeSlot: "09:00-10:00",
            payment: form.payment,
            bookingType: form.type,
          };
          await fetch(`${API_BASE}/bookings`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(bookingPayload),
          });
        } catch (e) {
          console.warn("Failed to create initial booking", e);
        }
      }

      toast.push("Customer added successfully", "success");
      onCreated && onCreated(newUser);
    } catch (err) {
      console.error(err);
      toast.push("Failed to create user", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Add Customer</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm">Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Service (optional)</label>
            <input
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              placeholder="Service name"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Staff (optional)</label>
            <select
              value={form.staff}
              onChange={(e) => setForm({ ...form, staff: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select staff</option>
              {staffList.map((s) => (
                <option key={s._id || s.id} value={s.staffId || s._id || s.id}>
                  {s.name || s.email}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm">Payment (optional)</label>
              <select
                value={form.payment}
                onChange={(e) => setForm({ ...form, payment: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Not Paid">Not Paid</option>
              </select>
            </div>
            <div>
              <label className="block text-sm">Booking Type (optional)</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option>Walkin</option>
                <option>Prebook</option>
                <option>Online</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-rose-500 text-white rounded cursor-pointer"
            >
              Done
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EditCustomerModal = ({ user, onClose, onSaved }) => {
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email)
      return toast.push("Name and email required", "error");
    setLoading(true);
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      const res = await fetch(`${USER_API_BASE}/users/${user._id || user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.push(data.message || "Failed to update user", "error");
        setLoading(false);
        return;
      }
      toast.push("Customer updated successfully", "success");
      onSaved && onSaved();
    } catch (err) {
      console.error(err);
      toast.push("Failed to update user", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Edit Customer</h3>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-sm">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-rose-500 text-white rounded cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ServiceModal = ({
  mode = "add",
  user,
  booking = null,
  onClose,
  onSaved,
}) => {
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({
    serviceId: booking?.serviceId || "",
    staffId: booking?.staffId || "",
    payment: booking?.payment || "Cash",
    bookingType: booking?.bookingType || "Walkin",
    date: booking?.date
      ? new Date(booking.date).toISOString().slice(0, 10)
      : "",
  });
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      let bookingServiceStaff = [];
      try {
        const sres = await fetch(`${API_BASE}/services`);
        if (sres.ok) {
          const d = await sres.json();
          const svc = (d.data && d.data.services) || [];
          setServices(svc);
          // capture booking-service staff if present (do not set yet)
          if (d.data && Array.isArray(d.data.staff) && d.data.staff.length) {
            bookingServiceStaff = d.data.staff;
          }
        }
      } catch (e) {
        console.warn("Failed to load services", e);
      }
      try {
        const token = localStorage.getItem("user")
          ? JSON.parse(localStorage.getItem("user")).token
          : null;
        const r = await fetch(`${USER_API_BASE}/users?role=Staff`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (r.ok) {
          const d = await r.json();
          const userServiceStaff = d.data?.users || [];
          // Prefer booking-service staff (they include `services` arrays). If none, fall back to user-service staff.
          if (bookingServiceStaff && bookingServiceStaff.length) {
            setStaff(bookingServiceStaff);
          } else {
            setStaff(userServiceStaff);
          }
        }
      } catch (e) {
        console.warn("Failed to load staff", e);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode !== "edit" && (!form.serviceId || !form.date))
      return toast.push(
        "Service and date are required. Staff is optional.",
        "error"
      );
    setLoading(true);
    try {
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;
      if (mode === "edit" && booking) {
        // Build payload with only changed fields so admin can update payment without triggering availability checks
        const payload = {};
        // serviceId (compare by string)
        const existingServiceId = booking.serviceId || booking.service || "";
        if (
          form.serviceId &&
          String(form.serviceId) !== String(existingServiceId)
        ) {
          payload.serviceId = form.serviceId;
        }
        // staffId
        const existingStaffId = booking.staffId || booking.staff || "";
        if ((form.staffId || "") !== (existingStaffId || "")) {
          payload.staffId = form.staffId || null;
        }
        // date (compare YYYY-MM-DD)
        const existingDate = booking.date
          ? new Date(booking.date).toISOString().slice(0, 10)
          : "";
        if (form.date && String(form.date) !== String(existingDate)) {
          payload.date = form.date;
          // include default timeSlot when changing date
          payload.timeSlot = "09:00-10:00";
        }
        // payment
        if (form.payment && form.payment !== booking.payment) {
          payload.payment = form.payment;
        }
        // bookingType
        if (form.bookingType && form.bookingType !== booking.bookingType) {
          payload.bookingType = form.bookingType;
        }

        const res = await fetch(
          `${API_BASE}/bookings/${booking._id || booking.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(payload),
          }
        );
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.push(data.message || "Failed to update booking", "error");
          setLoading(false);
          return;
        }
        toast.push("Booking updated successfully", "success");
        onSaved && onSaved();
      } else {
        const res = await fetch(`${API_BASE}/bookings`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            userId: user._id || user.id,
            serviceId: form.serviceId,
            staffId: form.staffId || null,
            date: form.date,
            timeSlot: "09:00-10:00",
            payment: form.payment,
            bookingType: form.bookingType,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.push(data.message || "Failed to create booking", "error");
          setLoading(false);
          return;
        }
        toast.push("Booking created successfully", "success");
        onSaved && onSaved();
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to save booking", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!booking) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : null;
      const res = await fetch(
        `${API_BASE}/admin/bookings/${booking._id || booking.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.push(data.message || "Failed to delete booking", "error");
        setLoading(false);
        return;
      }
      toast.push("Booking deleted successfully", "success");
      setShowDeleteConfirm(false);
      onSaved && onSaved();
    } catch (err) {
      console.error(err);
      toast.push("Failed to delete booking", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <h3 className="text-lg font-semibold mb-4">
          {mode === "edit"
            ? "Edit Service"
            : mode === "prebook"
            ? "Pre Book Service"
            : "Add Service"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm">Service *</label>
            <select
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select service</option>
              {services.map((s) => (
                <option
                  key={s._id || s.key || s.name}
                  value={s.key || s._id || s.name}
                >
                  {s.name || s.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm">Staff (optional)</label>
            <select
              value={form.staffId}
              onChange={(e) => setForm({ ...form, staffId: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select staff</option>
              {(() => {
                // filter staff by selected service. Support two shapes:
                // - booking-service staff entries: have `services` array containing service keys
                // - user-service staff entries: do not have `services`; match via Service.staffIds and user.staffId
                const selectedService = services.find(
                  (sv) =>
                    sv.key === form.serviceId ||
                    sv._id === form.serviceId ||
                    sv.id === form.serviceId ||
                    sv.name === form.serviceId
                );

                return staff
                  .filter((s) => {
                    if (!form.serviceId) return true;

                    // If staff has a services array (booking-service shape), match against it
                    if (Array.isArray(s.services) && s.services.length) {
                      return s.services
                        .map(String)
                        .includes(String(form.serviceId));
                    }

                    // If service document lists staffIds (Service.staffIds) and staff has staffId (user-service shape), match those
                    if (
                      selectedService &&
                      Array.isArray(selectedService.staffIds) &&
                      selectedService.staffIds.length
                    ) {
                      return selectedService.staffIds
                        .map(String)
                        .includes(String(s.staffId || s._id || s.id));
                    }

                    // No mapping info — be permissive (or you can choose to hide)
                    return false;
                  })
                  .map((s) => (
                    <option
                      key={s._id || s.id || s.staffId}
                      value={s.staffId || s._id || s.id}
                    >
                      {s.name || s.email}
                    </option>
                  ));
              })()}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm">Payment *</label>
              <select
                value={form.payment}
                onChange={(e) => setForm({ ...form, payment: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Not Paid">Not Paid</option>
              </select>
            </div>
            <div>
              <label className="block text-sm">Booking Type *</label>
              <select
                value={form.bookingType}
                onChange={(e) =>
                  setForm({ ...form, bookingType: e.target.value })
                }
                className="w-full border p-2 rounded"
              >
                <option value="Walkin">Walkin</option>
                <option value="Prebook">Prebook</option>
                <option value="Online">Online</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm">Date *</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-rose-500 text-white rounded cursor-pointer"
            >
              Save
            </button>
            {mode === "edit" && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors cursor-pointer"
              >
                Delete Booking
              </button>
            )}
          </div>
        </form>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4 text-red-600">
              Delete Booking
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this booking? This action cannot
              be undone.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-gray-200 rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors cursor-pointer"
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
