import React, { useState, useMemo } from "react";

const AdminStaff = ({ staffUsers, services, usersMap = {} }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query || !query.trim()) return staffUsers || [];
    const q = query.trim().toLowerCase();
    return (staffUsers || []).filter((s) =>
      (s.name || "").toLowerCase().includes(q)
    );
  }, [staffUsers, query]);
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">All Staff</h2>
        <div>
          <button
            title="Search staff"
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
        <div className="mb-4 flex gap-2">
          <input
            placeholder="Search staff by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border p-2 rounded w-64"
          />
          <button
            onClick={() => setQuery("")}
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
              <th className="border px-2 py-1">Staff ID</th>
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Email</th>
              <th className="border px-2 py-1">Services Assigned</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center text-gray-400">
                  No staff members yet. Create a user and set role to Staff.
                </td>
              </tr>
            )}
            {filtered.map((staff) => {
              const assignedServices = services.filter((svc) =>
                (svc.staffIds || []).includes(staff.staffId)
              );
              return (
                <tr key={staff._id}>
                  <td className="border px-2 py-1 font-mono">
                    {staff.staffId}
                  </td>
                  <td className="border px-2 py-1">{staff.name}</td>
                  <td className="border px-2 py-1">
                    {staff.email || usersMap[staff.staffId]?.email}
                  </td>
                  <td className="border px-2 py-1">
                    {assignedServices.length > 0 ? (
                      <div>
                        {assignedServices.map((svc) => (
                          <div key={svc.key} className="text-xs">
                            {svc.name}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-500 text-xs">
                        No services assigned
                      </span>
                    )}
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

export default AdminStaff;
