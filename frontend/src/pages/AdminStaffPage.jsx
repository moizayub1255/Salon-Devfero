import React, { useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import AdminStaff from "../admin-dashoard/adminComp/AdminStaff";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import TopNav from "../components/admin/TopNav";
import { clearLocalUser } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const AdminStaffPage = () => {
  const [staffUsers, setStaffUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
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
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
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
        title="Staff"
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

export default AdminStaffPage;
