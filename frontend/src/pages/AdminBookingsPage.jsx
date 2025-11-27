import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import AdminBookings from "../admin-dashoard/adminComp/AdminBookings";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4000/api";

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [usersById, setUsersById] = useState({});
  const [services, setServices] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const toast = useToast();
  const STATUSES = [
    "Pending",
    "Confirmed",
    "Checked-In",
    "In-Service",
    "Completed",
    "Cancelled",
    "No-Show",
  ];

  const loadBookings = async () => {
    try {
      const res = await fetch(`${API_BASE}/bookings`);
      const data = await res.json();

      if (!data.success) {
        toast.push("Failed to load bookings", "error");
        return;
      }

      const list = data.data?.bookings || [];

      // Gather distinct userIds
      const ids = Array.from(
        new Set(list.map((b) => b.userId).filter(Boolean))
      );

      // Build a local map for user objects
      let localUsersById = {};
      if (ids.length) {
        try {
          const ures = await fetch(
            `${USER_API_BASE}/users?ids=${encodeURIComponent(ids.join(","))}`
          );
          const udata = await ures.json();
          if (udata.success && Array.isArray(udata.data?.users)) {
            udata.data.users.forEach((u) => {
              const name =
                u.name ||
                `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                u.email ||
                u._id ||
                u.id;
              const userObj = {
                id: u._id || u.id,
                name,
                email: u.email,
                phone: u.phone || u.mobile || "",
              };
              if (u._id) localUsersById[u._id] = userObj;
              if (u.id) localUsersById[u.id] = userObj;
            });
          }
        } catch (e) {
          console.warn("Failed to load users for bookings", e);
        }
      }

      if (Object.keys(localUsersById).length) {
        setUsersById(localUsersById);
      }

      setBookings(
        list.map((b) => ({
          ...b,
          userInfo: localUsersById[b.userId] || usersById[b.userId] || null,
          userName:
            (localUsersById[b.userId] && localUsersById[b.userId].name) ||
            (usersById[b.userId] && usersById[b.userId].name) ||
            b.userName ||
            b.userId ||
            "Guest",
        }))
      );
    } catch (err) {
      console.error(err);
      toast.push("Failed to load bookings", "error");
    }
  };

  useEffect(() => {
    if (!bookings.length) return;
    setBookings((prev) =>
      prev.map((b) => {
        const info = usersById[b.userId] || null;
        return {
          ...b,
          userInfo: info || b.userInfo || null,
          userName: (info && info.name) || b.userName || b.userId || "Guest",
        };
      })
    );
  }, [usersById]);

  const loadCatalog = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      const data = await res.json();
      if (data.success && data.data) {
        setServices(
          Array.isArray(data.data.services) ? data.data.services : []
        );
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

      if (data.success && data.data?.users) {
        const sortedUsers = data.data.users.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        // Filter staff users
        const staff = sortedUsers.filter(
          (u) => u.role && u.role.toLowerCase() === "staff"
        );
        setStaffUsers(staff);

        // Merge into usersById
        try {
          const map = {};
          sortedUsers.forEach((u) => {
            const id = u._id || u.id;
            if (!id) return;
            const name =
              u.name ||
              `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
              u.email ||
              id;
            map[id] = {
              id,
              name,
              email: u.email,
              phone: u.phone || u.mobile || "",
            };
          });
          setUsersById((prev) => ({ ...(prev || {}), ...map }));
        } catch (e) {
          console.warn("Failed to merge users into usersById", e);
        }
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.push("Error loading users: " + err.message, "error");
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Booking status updated", "success");
        loadBookings();
      } else toast.push(data.message || "Failed to update booking", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update booking", "error");
    }
  };

  const handleDeleteBooking = async (id) => {
    try {
      const ok = window.confirm(
        "Are you sure you want to delete this booking?"
      );
      if (!ok) return;

      const res = await fetch(`${API_BASE}/admin/bookings/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Booking deleted", "success");
        loadBookings();
      } else {
        toast.push(data.message || "Failed to delete booking", "error");
      }
    } catch (e) {
      console.error(e);
      toast.push("Failed to delete booking", "error");
    }
  };

  useEffect(() => {
    loadBookings();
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
          <h1 className="text-xl font-bold">Bookings</h1>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="hidden md:flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">Bookings</h1>
          </div>

          <AdminBookings
            bookings={bookings}
            STATUSES={STATUSES}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onDeleteBooking={handleDeleteBooking}
            usersById={usersById}
            services={services}
            staffUsers={staffUsers}
          />
        </div>
      </main>
    </div>
  );
};

export default AdminBookingsPage;
