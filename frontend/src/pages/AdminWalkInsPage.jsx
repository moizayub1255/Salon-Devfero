import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import AdminWalkIns from "../admin-dashoard/adminComp/AdminWalkIns";
import TopNav from "../components/admin/TopNav";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4000/api";

const AdminWalkInsPage = () => {
  const [walkInCustomers, setWalkInCustomers] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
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
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        // Filter staff users
        const staff = sortedUsers.filter(
          (u) => u.role && u.role.toLowerCase() === "staff"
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
<<<<<<< Updated upstream
    <div className="admin-main-container min-h-screen">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="w-full p-6 min-w-0 overflow-x-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between mb-4">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-md bg-white shadow-sm"
            aria-label="Open menu"
          >
            <svg
              className="w-6 h-6 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              ></path>
            </svg>
          </button>
          <h1 className="text-xl font-bold">Walk-In Payments</h1>
        </div>
=======
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
>>>>>>> Stashed changes

      <TopNav
        title="Walk-In Payments"
        mobileMenuOpen={mobileOpen}
        setMobileMenuOpen={setMobileOpen}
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
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4">
              <AdminWalkIns
                walkInCustomers={walkInCustomers}
                staffUsers={staffUsers}
              />
            </div>
          </div>
<<<<<<< Updated upstream

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
            <TopNav
              title="Walk-In Payments"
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

          <AdminWalkIns
            walkInCustomers={walkInCustomers}
            staffUsers={staffUsers}
          />
        </div>
      </main>
=======
        </main>
      </div>
>>>>>>> Stashed changes
    </div>
  );
};

export default AdminWalkInsPage;
