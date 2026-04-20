import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import AdminWalkIns from "../admin-dashoard/adminComp/AdminWalkIns";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import TopNav from "../components/admin/TopNav";
import { clearLocalUser } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4000/api";

const AdminWalkInsPage = () => {
  const [walkInCustomers, setWalkInCustomers] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const toast = useToast();

  const loadWalkInCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE}/walk-in-payments`);
      const data = await res.json();
      if (data.success) {
        setWalkInCustomers(data.data.payments || []);
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to load walk-in payments", "error");
    }
  };

  const loadUsers = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      const res = await fetch(`${USER_API_BASE}/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();

      if (data.success && data.data?.users) {
        const sortedUsers = data.data.users.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );

        // Filter staff users
        const staff = sortedUsers.filter(
          (u) => u.role && u.role.toLowerCase() === "staff",
        );
        setStaffUsers(staff);
      } else {
        setStaffUsers([]);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.push("Error loading users: " + err.message, "error");
    }
  };

  useEffect(() => {
    loadWalkInCustomers();
    loadUsers();
  }, []);

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        adminUser={
          (JSON.parse(localStorage.getItem("user") || "null") || {}).user ||
          JSON.parse(localStorage.getItem("user") || "null")
        }
        onEditProfile={() => setShowEditProfile(true)}
      />

      <TopNav
        title="Walk-In Payments"
        mobileMenuOpen={mobileOpen}
        setMobileMenuOpen={setMobileOpen}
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
              <AdminWalkIns
                walkInCustomers={walkInCustomers}
                staffUsers={staffUsers}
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

export default AdminWalkInsPage;
