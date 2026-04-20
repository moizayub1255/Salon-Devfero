import React, { useEffect, useState } from "react";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import AdminCustomers from "../admin-dashoard/adminComp/AdminCustomers";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import { useToast } from "../components/Toast";
import { clearLocalUser } from "../utils/auth";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const AdminCustomersPage = () => {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const PAGE_SIZE = 10;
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
        },
      );

      const data = await res.json();

      if (data.success && data.data) {
        const fetched = data.data.users || data.data.users || [];
        const sortedUsers = (fetched || []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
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
          "error",
        );
        return;
      }

      if (newRole === "Staff") {
        const userObj = users.find((u) => u._id === userId || u.id === userId);
        const defaultName = (userObj && (userObj.name || userObj.email)) || "";
        const staffId = window.prompt(
          `Provide a unique staff ID for ${defaultName} (e.g. STAFF001):`,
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
          "error",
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
        },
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
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        adminUser={
          (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
          JSON.parse(localStorage.getItem("user") || "null")
        }
        onEditProfile={() => setShowEditProfile(true)}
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
          clearLocalUser();
          window.location.href = "/signin";
        }}
      />

      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="pt-4 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto">
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4">
              <AdminCustomers
                users={users}
                onUpdateUserRole={handleUpdateUserRole}
                onUpdateUserProfile={handleUpdateUserProfile}
                refreshUsers={loadUsers}
                page={page}
                totalUsers={totalUsers}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={
          (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
          JSON.parse(localStorage.getItem("user") || "null")
        }
      />
    </div>
  );
};

export default AdminCustomersPage;
