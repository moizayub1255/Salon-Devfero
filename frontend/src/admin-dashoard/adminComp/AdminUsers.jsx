import React, { useState } from "react";
import EditUserModal from "./EditUserModal";

const AdminUsers = ({ users, onUpdateUserRole, onUpdateUserProfile }) => {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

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
      <h2 className="text-2xl font-bold mb-4">All Users</h2>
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
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-gray-400">
                  No users
                </td>
              </tr>
            )}
            {users.map((u) => (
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
