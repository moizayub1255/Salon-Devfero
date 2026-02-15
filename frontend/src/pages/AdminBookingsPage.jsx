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
        // If timeSlot missing, treat booking as end of day so "upcoming" includes same-day bookings
        const rawTs = b.timeSlot || "23:59";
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
          String(b.staff?.id) === String(selectedStaff),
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
        new Set(list.map((b) => b.userId).filter(Boolean)),
      );

      let localUsersById = {};
      if (ids.length) {
        try {
          const stored = localStorage.getItem("user");
          const token = stored ? JSON.parse(stored).token : null;
          const userDataFn = async () => {
            const ures = await fetch(
              `${USER_API_BASE}/users?ids=${encodeURIComponent(ids.join(","))}`,
              { headers: token ? { Authorization: `Bearer ${token}` } : {} },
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
        list.map((b) => {
          // Resolve service name from services array if not already set
          let serviceName = b.serviceName;
          if (!serviceName && b.serviceId && services && services.length > 0) {
            const service = services.find(
              (s) =>
                s._id === b.serviceId ||
                s.id === b.serviceId ||
                s.key === b.serviceId,
            );
            serviceName = service ? service.name : b.serviceName;
          }

          // Resolve staff name from staffUsers array if not already set
          let staffName = b.staffName;
          if (!staffName && b.staffId && staffUsers && staffUsers.length > 0) {
            const staff = staffUsers.find(
              (s) =>
                s._id === b.staffId ||
                s.id === b.staffId ||
                s.staffId === b.staffId,
            );
            staffName = staff ? staff.name : b.staffName;
          }

          return {
            ...b,
            serviceName,
            staffName,
            userInfo: localUsersById[b.userId] || usersById[b.userId] || null,
            userName:
              (localUsersById[b.userId] && localUsersById[b.userId].name) ||
              (usersById[b.userId] && usersById[b.userId].name) ||
              b.userName ||
              b.userId ||
              "Guest",
          };
        }),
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

        // Resolve service name from services array if not already set
        let serviceName = b.serviceName;
        if (!serviceName && b.serviceId && services && services.length > 0) {
          const service = services.find(
            (s) =>
              s._id === b.serviceId ||
              s.id === b.serviceId ||
              s.key === b.serviceId,
          );
          serviceName = service ? service.name : b.serviceName;
        }

        // Resolve staff name from staffUsers array if not already set
        let staffName = b.staffName;
        if (!staffName && b.staffId && staffUsers && staffUsers.length > 0) {
          const staff = staffUsers.find(
            (s) =>
              s._id === b.staffId ||
              s.id === b.staffId ||
              s.staffId === b.staffId,
          );
          staffName = staff ? staff.name : b.staffName;
        }

        return {
          ...b,
          serviceName,
          staffName,
          userInfo: info || b.userInfo || null,
          userName: (info && info.name) || b.userName || b.userId || "Guest",
        };
      }),
    );
  }, [usersById, services, staffUsers]);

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
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );

        const staff = sortedUsers.filter(
          (u) => u.role && u.role.toLowerCase() === "staff",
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
        "Are you sure you want to delete this booking?",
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
    console.log("[AdminBookingsPage] CALENDAR DATA:");
    console.log("  Bookings:", bookings.length, bookings);
    console.log("  Services:", services.length, services);
    console.log("  Staff Users:", staffUsers.length, staffUsers);
    console.log("  Users By ID:", Object.keys(usersById).length, "users");

    // Check if bookings have required fields
    if (bookings.length > 0) {
      const firstBooking = bookings[0];
      console.log("  First Booking Structure:", {
        id: firstBooking.id || firstBooking._id,
        date: firstBooking.date,
        timeSlot: firstBooking.timeSlot,
        serviceName: firstBooking.serviceName,
        staffName: firstBooking.staffName,
        userName: firstBooking.userName,
        status: firstBooking.status,
      });
    }
  }, [bookings, services, staffUsers, usersById]);

  return (
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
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
        <main className="pt-4 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Calendar Section */}
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4 md:p-4">
              <StaffCalendar
                rawBookings={bookings}
                services={services}
                staffUsers={staffUsers}
                usersById={usersById}
              />
            </div>

            {/* Future Appointments Section */}
            <div className="card rounded-xl shadow-sm border border-gray-100 p-4 md:p-4">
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
