import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import AdminStaff from "../admin-dashoard/adminComp/AdminStaff";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4000/api";

const AdminStaffPage = () => {
  const [staffUsers, setStaffUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const toast = useToast();

  const loadCatalog = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      const data = await res.json();
      if (data.success && data.data) {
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
      toast.push("Failed to load catalog", "error");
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

      // we keep loading users for other purposes but staff list is sourced from booking-service catalog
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
      toast.push("Error loading users: " + err.message, "error");
    }
  };

  useEffect(() => {
    loadCatalog();
    loadUsers();
  }, []);

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="md:ml-64 w-full p-6">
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
          <h1 className="text-xl font-bold">Staff Members</h1>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="hidden md:flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">Staff Members</h1>
          </div>

          <AdminStaff
            staffUsers={staffUsers}
            services={services}
            usersMap={usersMap}
          />
        </div>
      </main>
    </div>
  );
};

export default AdminStaffPage;
