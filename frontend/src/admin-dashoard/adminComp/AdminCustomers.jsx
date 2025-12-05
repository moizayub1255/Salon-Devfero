import React, { useState, useMemo } from "react";
import Avatar from "../../components/Avatar";

const AdminCustomers = ({
  users,
  limit = null,
  onUpdateUserRole,
  onUpdateUserProfile,
}) => {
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

  const getLastActivity = (user) => {
    // You can customize this based on user data available
    if (user.lastActivityType) return user.lastActivityType;
    if (user.role === "Staff") return "Staff";
    return "Booking";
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
            <button className="px-6 py-2 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-lg font-semibold hover:from-rose-500 hover:to-pink-500 transition-all shadow-md hover:shadow-lg cursor-pointer">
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
              <tr className="bg-gradient-to-r from-rose-100 to-pink-100 border-b border-gray-200">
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
                    Role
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
                sorted.map((customer) => (
                  <tr
                    key={customer._id || customer.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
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
                      {onUpdateUserRole ? (
                        <select
                          value={customer.role || "Customer"}
                          onChange={(e) =>
                            onUpdateUserRole(
                              customer._id || customer.id,
                              e.target.value
                            )
                          }
                          className="border border-gray-300 rounded p-1 text-sm cursor-pointer"
                        >
                          <option value="Customer">Customer</option>
                          <option value="Staff">Staff</option>
                          <option value="Manager">Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                      ) : (
                        <span className="text-sm text-gray-600">
                          {customer.role || "Customer"}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {getLastActivity(customer)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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

export default AdminCustomers;
