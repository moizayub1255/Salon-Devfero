import React, { useEffect, useState } from "react";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import AdminCustomers from "../admin-dashoard/adminComp/AdminCustomers";
import { useToast } from "../components/Toast";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const AdminCustomersPage = () => {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const PAGE_SIZE = 10;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toast = useToast();

  const loadUsers = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      const res = await fetch(
        `${USER_API_BASE}/users?page=${page}&limit=${PAGE_SIZE}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      const data = await res.json();

      if (data.success && data.data) {
        const fetched = data.data.users || data.data.users || [];
        const sortedUsers = (fetched || []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setUsers(sortedUsers);
        // store total count if backend provided
        if (typeof data.data.total !== "undefined") {
          setTotalUsers(parseInt(data.data.total, 10) || 0);
        }
      } else {
        setUsers([]);
        setTotalUsers(0);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.push("Failed to load customers", "error");
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      const token = currentUser?.token;
      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error"
        );
        return;
      }

      if (newRole === "Staff") {
        const userObj = users.find((u) => u._id === userId || u.id === userId);
        const defaultName = (userObj && (userObj.name || userObj.email)) || "";
        const staffId = window.prompt(
          `Provide a unique staff ID for ${defaultName} (e.g. STAFF001):`
        );
        if (!staffId) {
          loadUsers();
          return;
        }

        try {
          const csr = await fetch(`${API_BASE}/admin/staff`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ staffId, name: defaultName, services: [] }),
          });
          const cData = await csr.json();
          if (!cData.success) {
            toast.push(cData.message || "Failed to create staff", "error");
            return;
          }

          const res = await fetch(`${USER_API_BASE}/users/${userId}/role`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ role: newRole }),
          });
          const data = await res.json();
          if (res.ok && data.success) {
            try {
              await fetch(`${USER_API_BASE}/users/${userId}`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ staffId }),
              });
            } catch (e) {
              console.warn("Failed to attach staffId to user profile", e);
            }
            toast.push(`User role updated to ${newRole}`, "success");
            setTimeout(() => loadUsers(), 400);
            return;
          } else {
            toast.push(data.message || "Failed to update user role", "error");
            return;
          }
        } catch (e) {
          console.error(e);
          toast.push("Failed to create staff / update role", "error");
          return;
        }
      }

      try {
        const res = await fetch(`${USER_API_BASE}/users/${userId}/role`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role: newRole }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          toast.push(`User role updated to ${newRole}`, "success");
          setTimeout(() => loadUsers(), 300);
        } else {
          toast.push(data.message || "Failed to update user role", "error");
        }
      } catch (err) {
        console.error(err);
        toast.push("Failed to update user role", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to update user role", "error");
    }
  };

  const handleUpdateUserProfile = async (updatedUser) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      const token = currentUser?.token;
      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error"
        );
        return;
      }
      const res = await fetch(
        `${USER_API_BASE}/users/${updatedUser._id || updatedUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            role: updatedUser.role,
            status: updatedUser.status,
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.push("User profile updated", "success");
        setTimeout(() => loadUsers(), 400);
      } else {
        toast.push(data.message || "Failed to update user profile", "error");
        loadUsers();
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.push("Failed to update user profile: " + error.message, "error");
      loadUsers();
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page]);

  return (
<<<<<<< Updated upstream
    <div className="admin-main-container min-h-screen">
=======
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
>>>>>>> Stashed changes
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <TopNav
        title="Customers"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        adminUser={
          (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
          JSON.parse(localStorage.getItem("user") || "null")
        }
        onLogout={() => {
          try {
            localStorage.removeItem("user");
          } catch (e) {}
          window.location.href = "/signin";
        }}
      />

      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="pt-20 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto">
<<<<<<< Updated upstream
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>

            {/* Top header with notifications + avatar */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
              <TopNav
                title="Customers"
                adminUser={
                  (JSON.parse(localStorage.getItem("user") || "null") || {})
                    .user || JSON.parse(localStorage.getItem("user") || "null")
                }
                onLogout={() => {
                  try {
                    localStorage.removeItem("user");
                  } catch (e) {}
                  window.location.href = "/signin";
                }}
              />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
=======
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4">
>>>>>>> Stashed changes
              <AdminCustomers
                users={users}
                onUpdateUserRole={handleUpdateUserRole}
                onUpdateUserProfile={handleUpdateUserProfile}
                refreshUsers={loadUsers}
              />
              {/* Server-side pagination controls */}
              {totalUsers > PAGE_SIZE && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className={`px-3 py-1 rounded-lg border ${
                        page <= 1
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-white hover:bg-gray-50"
                      }`}
                    >
                      Previous
                    </button>
                    <button
                      onClick={() =>
                        setPage((p) =>
                          Math.min(Math.ceil(totalUsers / PAGE_SIZE), p + 1)
                        )
                      }
                      disabled={page >= Math.ceil(totalUsers / PAGE_SIZE)}
                      className={`px-3 py-1 rounded-lg border ${
                        page >= Math.ceil(totalUsers / PAGE_SIZE)
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-white hover:bg-gray-50"
                      }`}
                    >
                      Next
                    </button>
                  </div>
                  <div className="text-sm text-gray-600">
                    Page {page} of{" "}
                    {Math.max(1, Math.ceil(totalUsers / PAGE_SIZE))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminCustomersPage;
