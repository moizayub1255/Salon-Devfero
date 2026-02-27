import React, { useState, useEffect } from "react";
import ManagerStaff from "./ManagerStaff";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const ManagerStaffManagement = ({ staffMembers = [], onRefresh, loading }) => {
  const [services, setServices] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [localStaffMembers, setLocalStaffMembers] = useState([]);
  const [isLoadingLocal, setIsLoadingLocal] = useState(false);

  // Load staff directly from services endpoint
  const loadStaffDirect = async () => {
    try {
      setIsLoadingLocal(true);
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        console.warn("No token for loading staff");
        return;
      }

      const res = await fetch(`${API_BASE}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        console.error("Failed to load staff from services", res.status);
        return;
      }

      const data = await res.json();

      if (data && data.success && data.data && data.data.staff) {
        const staffData = data.data.staff;
        const normalizedStaff = Array.isArray(staffData)
          ? staffData
          : Object.keys(staffData || {}).map((k) => ({
              staffId: k,
              ...(staffData[k] || {}),
            }));

        // Filter only Staff role (not Manager)
        const staffOnly = (normalizedStaff || []).filter(
          (s) => (s.role || "Staff").toLowerCase() === "staff",
        );

        setLocalStaffMembers(staffOnly);
        console.debug("Loaded staff directly from component", staffOnly.length);
      } else {
        console.warn("No staff data found in response", data);
        setLocalStaffMembers([]);
      }
    } catch (e) {
      console.error("Error loading staff directly:", e);
      setLocalStaffMembers([]);
    } finally {
      setIsLoadingLocal(false);
    }
  };

  // Load services
  const loadServices = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (!res.ok) return;

      const data = await res.json();

      if (data?.success && data?.data?.services) {
        const svcData = data.data.services;
        const normalizedServices = Array.isArray(svcData)
          ? svcData
          : Object.keys(svcData || {}).map((k) => ({
              key: k,
              ...(svcData[k] || {}),
            }));
        setServices(normalizedServices);
      } else if (Array.isArray(data)) {
        setServices(data);
      }
    } catch (e) {
      console.warn("Failed to load services", e);
    }
  };

  // Load users for mapping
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
    }
  };

  // Initial load
  useEffect(() => {
    loadStaffDirect();
    loadServices();
    loadUsers();
  }, []);

  // Handle refresh when staff is added/updated - reload everything
  const handleStaffRefresh = async () => {
    // Load staff directly
    await loadStaffDirect();
    // Also reload services and users
    await Promise.all([loadServices(), loadUsers()]);
    // Call parent refresh if provided
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <div
      className="p-6 lg:p-8 space-y-6"
      style={{ backgroundColor: "#fff", minHeight: "100vh" }}
    >
      <ManagerStaff
        staffUsers={localStaffMembers}
        services={services}
        usersMap={usersMap}
        onStaffAdded={handleStaffRefresh}
      />
    </div>
  );
};

export default ManagerStaffManagement;
