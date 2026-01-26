import React, { useState, useMemo } from "react";
import EditUserModal from "./EditUserModal";

const AdminUsers = ({ users, onUpdateUserRole, onUpdateUserProfile }) => {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query || !query.trim()) return users || [];
    const q = query.trim().toLowerCase();
    return (users || []).filter((u) =>
      (u.name || "").toLowerCase().includes(q)
    );
  }, [users, query]);

  const handleEditClick = (user) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditModalOpen(false);
    setSelectedUser(null);
  };

  const handleSaveUser = (updatedUser) => {
    if (onUpdateUserProfile) {
      onUpdateUserProfile(updatedUser);
    }
    setEditModalOpen(false);
    setSelectedUser(null);
  };

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">All Users</h2>
        <div>
          <button
            title="Search users"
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
            placeholder="Search users by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border p-2 rounded w-80"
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
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Email</th>
              <th className="border px-2 py-1">Phone</th>
              <th className="border px-2 py-1">Role</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-gray-400">
                  No users
                </td>
              </tr>
            )}
            {filtered.map((u) => (
              <tr key={u._id}>
                <td className="border px-2 py-1">{u.name}</td>
                <td className="border px-2 py-1">{u.email}</td>
                <td className="border px-2 py-1">{u.phone}</td>
                <td className="border px-2 py-1">
                  <select
                    value={u.role || "Customer"}
                    onChange={(e) => onUpdateUserRole(u._id, e.target.value)}
                    className="border p-1 rounded"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Staff">Staff</option>
                    <option value="Manager">Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </td>
                <td className="border px-2 py-1">{u.status}</td>
                <td className="border px-2 py-1">
                  <button
                    className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                    onClick={() => handleEditClick(u)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EditUserModal
        isOpen={editModalOpen}
        onClose={handleCloseModal}
        user={selectedUser}
        onSave={handleSaveUser}
      />
    </section>
  );
};

export default AdminUsers;

