import React, { useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import AdminStaff from "../admin-dashoard/adminComp/AdminStaff";
import TopNav from "../components/admin/TopNav";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const AdminStaffPage = () => {
  const [staffUsers, setStaffUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toast = useToast();

  const loadCatalog = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        console.warn("Failed to load services:", res.status, text);
        toast.push(`Failed to load services: ${res.status}`, "error");
        return;
      }
      let data;
      try {
        data = await res.json();
      } catch (err) {
        const txt = await res.text().catch(() => "(no body)");
        console.warn("Services response not JSON:", txt, err);
        toast.push("Failed to load services: invalid response", "error");
        return;
      }
      if (data && data.success && data.data) {
        const svcData = data.data.services;
        const normalizedServices = Array.isArray(svcData)
          ? svcData
          : Object.keys(svcData || {}).map((k) => ({
              key: k,
              ...(svcData[k] || {}),
            }));

        const staffData = data.data.staff;
        const normalizedStaff = Array.isArray(staffData)
          ? staffData
          : Object.keys(staffData || {}).map((k) => ({
              staffId: k,
              ...(staffData[k] || {}),
            }));

        setServices(normalizedServices);
        setStaffUsers(normalizedStaff);
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to load staff data", "error");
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
        const map = {};
        sortedUsers.forEach((u) => {
          if (u.staffId) map[u.staffId] = u;
        });
        setUsersMap(map);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.push("Error loading staff data: " + err.message, "error");
    }
  };

  useEffect(() => {
    loadCatalog();
    loadUsers();
  }, []);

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

<<<<<<< Updated upstream
      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              {/* <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Staff Management
                </h1>
                <p className="text-gray-600 mt-2">
                  Manage your team members and their assigned services
                </p>
              </div> */}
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
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
              <TopNav
                title="Staff"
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
      <TopNav
        title="Staff"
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
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4">
>>>>>>> Stashed changes
              <AdminStaff
                staffUsers={staffUsers}
                services={services}
                usersMap={usersMap}
                onStaffAdded={() => {
                  loadCatalog();
                  loadUsers();
                }}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminStaffPage;
