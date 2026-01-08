import React, { useEffect, useMemo, useState } from "react";
import { useToast } from "../components/Toast";
import TopNav from "../components/admin/TopNav";
import Sidebar from "../admin-dashoard/Sidebar";
import StaffCalendar from "../admin-dashoard/adminComp/StaffCalendar";
import AdminBookings from "../admin-dashoard/adminComp/AdminBookings";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

// Cache & debounce helpers to prevent rate-limiting
const apiCache = { bookings: null, services: null, users: null };
const API_DEBOUNCE_MS = 5000;

const cachedFetch = async (key, fn) => {
  if (apiCache[key] && Date.now() - apiCache[key].time < API_DEBOUNCE_MS) {
    return apiCache[key].data;
  }
  try {
    const data = await fn();
    apiCache[key] = { data, time: Date.now() };
    return data;
  } catch (err) {
    console.warn(`Failed to fetch ${key}:`, err);
    return null;
  }
};

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [usersById, setUsersById] = useState({});
  const [services, setServices] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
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

  // Only future appointments, sorted ascending by date/time
  const futureBookings = useMemo(() => {
    const now = Date.now();
    const toDateTime = (b) => {
      try {
        const d = new Date(b.date);
        if (isNaN(d)) return null;
        const ds = d.toDateString();
        const rawTs = b.timeSlot || "00:00";
        const ts = String(rawTs).split("-")[0].trim();
        const dt = new Date(`${ds} ${ts}`);
        if (isNaN(dt)) return null;
        return dt;
      } catch {
        return null;
      }
    };

    let filtered = (bookings || []).filter((b) => {
      const dt = toDateTime(b);
      if (!dt) return false;
      const status = (b.status || "").toLowerCase();
      if (["cancelled", "completed", "no-show"].includes(status)) return false;
      return dt.getTime() > now;
    });

    // Apply staff filter
    if (selectedStaff) {
      filtered = filtered.filter(
        (b) =>
          String(b.staffId) === String(selectedStaff) ||
          String(b.staff?.id) === String(selectedStaff)
      );
    }

    // Apply date filter
    if (selectedDate) {
      filtered = filtered.filter((b) => {
        const bookingDate = new Date(b.date).toISOString().split("T")[0];
        return bookingDate === selectedDate;
      });
    }

    return filtered.sort((a, b) => {
      const da = toDateTime(a)?.getTime() || 0;
      const db = toDateTime(b)?.getTime() || 0;
      return da - db;
    });
  }, [bookings, selectedStaff, selectedDate]);

  const loadBookings = async () => {
    try {
      const data = await cachedFetch("bookings", async () => {
        const res = await fetch(`${API_BASE}/bookings`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      });

      if (!data || !data.success) {
        toast.push("Failed to load bookings", "error");
        return;
      }

      const list = data.data?.bookings || [];

      const ids = Array.from(
        new Set(list.map((b) => b.userId).filter(Boolean))
      );

      let localUsersById = {};
      if (ids.length) {
        try {
          const stored = localStorage.getItem("user");
          const token = stored ? JSON.parse(stored).token : null;
          const userDataFn = async () => {
            const ures = await fetch(
              `${USER_API_BASE}/users?ids=${encodeURIComponent(ids.join(","))}`,
              { headers: token ? { Authorization: `Bearer ${token}` } : {} }
            );
            if (!ures.ok) throw new Error(`HTTP ${ures.status}`);
            return await ures.json();
          };
          const udata = await cachedFetch("users", userDataFn);
          if (udata && udata.success && Array.isArray(udata.data?.users)) {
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
    const data = await cachedFetch("services", async () => {
      const res = await fetch(`${API_BASE}/services`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    });
    if (data && data.success && data.data) {
      setServices(Array.isArray(data.data.services) ? data.data.services : []);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await cachedFetch("staffusers", async () => {
        const user = JSON.parse(localStorage.getItem("user"));
        const token = user?.token;

        const res = await fetch(`${USER_API_BASE}/users`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      });

      if (data && data.success && data.data?.users) {
        const sortedUsers = data.data.users.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        const staff = sortedUsers.filter(
          (u) => u.role && u.role.toLowerCase() === "staff"
        );
        setStaffUsers(staff);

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
              profileImage: u.profileImage || null,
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

  useEffect(() => {
    console.log("[AdminBookingsPage] bookings:", bookings.length, bookings);
    console.log("[AdminBookingsPage] services:", services.length);
    console.log(
      "[AdminBookingsPage] staffUsers:",
      staffUsers.length,
      staffUsers
    );
    console.log("[AdminBookingsPage] usersById keys:", Object.keys(usersById));
  }, [bookings, services, staffUsers, usersById]);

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
        title="Appointments"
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
          <div className="max-w-7xl mx-auto space-y-6">
<<<<<<< Updated upstream
            <div className="flex items-center justify-between mb-6">
              {/* <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                Appointments
              </h1> */}
              <div className="flex items-center gap-2">
                {/* Filters button - Mobile only */}
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="md:hidden p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
                  aria-label="Open filters"
                  title="Open filters"
                >
                  <svg
                    className="w-6 h-6 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
                  aria-label="Toggle menu"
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
            </div>

            {/* Top header with notifications + avatar */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
              <TopNav
                title="Appointments"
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

            {/* Calendar Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
=======
            {/* Calendar Section */}
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4 md:p-4">
>>>>>>> Stashed changes
              <StaffCalendar
                rawBookings={bookings}
                services={services}
                staffUsers={staffUsers}
                usersById={usersById}
              />
            </div>

            {/* Future Appointments Section */}
<<<<<<< Updated upstream
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
=======
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4 md:p-4">
>>>>>>> Stashed changes
              <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-4">
                Upcoming Appointments
              </h2>
              <AdminBookings
                bookings={futureBookings}
                STATUSES={STATUSES}
                onUpdateBookingStatus={handleUpdateBookingStatus}
                onDeleteBooking={handleDeleteBooking}
                usersById={usersById}
                services={services}
                staffUsers={staffUsers}
                users={Object.values(usersById)}
                onBookingCreated={(newBooking) => {
                  toast.push("Booking created successfully!", "success");
                  loadBookings();
                }}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminBookingsPage;
