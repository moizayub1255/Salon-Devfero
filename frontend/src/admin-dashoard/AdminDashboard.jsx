import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4000/api";

const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [usersById, setUsersById] = useState({});
  const [users, setUsers] = useState([]);
  const [walkInCustomers, setWalkInCustomers] = useState([]);
  const [svcForm, setSvcForm] = useState({
    key: "",
    name: "",
    duration: 60,
    price: 0,
  });
  const [staffForm, setStaffForm] = useState({
    staffId: "",
    name: "",
    services: "",
  });
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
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

  // Updated: build users map first, then set bookings once with names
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

      // Build a local map for names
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
              if (u._id) localUsersById[u._id] = name;
              if (u.id) localUsersById[u.id] = name;
            });
          }
        } catch (e) {
          console.warn("Failed to load users for bookings", e);
        }
      }

      // Keep usersById in state for other UI parts
      if (Object.keys(localUsersById).length) {
        setUsersById(localUsersById);
      }

      // Now set bookings with resolved userName
      setBookings(
        list.map((b) => ({
          ...b,
          userName:
            localUsersById[b.userId] ||
            usersById[b.userId] || // fall back to existing state map if any
            b.userName ||
            b.userId ||
            "Guest",
          // userPhone: usersByPhone[b.userId] || b.userPhone || "N/A",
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
      prev.map((b) => ({
        ...b,
        userName: usersById[b.userId] || b.userName || b.userId || "Guest",
      }))
    );
  }, [usersById]);

  const handleUpdateService = async (id, updates) => {
    try {
      const res = await fetch(`${API_BASE}/admin/services/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Service updated", "success");
        setEditingServiceId(null);
        setEditingService(null);
        loadCatalog();
      } else toast.push(data.message || "Failed to update service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update service", "error");
    }
  };

  const handleDeleteService = async (id) => {
    if (!confirm("Delete this service? This cannot be undone.")) return;
    try {
      const res = await fetch(`${API_BASE}/admin/services/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Service deleted", "success");
        loadCatalog();
      } else toast.push(data.message || "Failed to delete service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to delete service", "error");
    }
  };

  const loadCatalog = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      const data = await res.json();
      if (data.success && data.data) {
        setServices(
          Array.isArray(data.data.services) ? data.data.services : []
        );
        setStaff(Array.isArray(data.data.staff) ? data.data.staff : []);
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to load catalog", "error");
    }
  };

  const loadWalkInCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE}/walk-in-payments`);
      const data = await res.json();
      if (data.success) {
        setWalkInCustomers(data.data.payments || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      console.log("Loading users...");
      console.log("Token available:", !!token);
      console.log("User role:", user?.role);
      console.log("API endpoint:", `${USER_API_BASE}/users`);

      const res = await fetch(`${USER_API_BASE}/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Response data:", data);

      if (data.success && data.data?.users) {
        // Sort by newest first
        const sortedUsers = data.data.users.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        console.log("Setting users:", sortedUsers.length);
        setUsers(sortedUsers);
      } else if (!data.success) {
        console.log("API returned error:", data.message);
        toast.push(
          "Failed to load users: " + (data.message || "Unknown error"),
          "error"
        );
      } else {
        console.log("No users data in response");
        setUsers([]);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.push("Error loading users: " + err.message, "error");
    }
  };

  const handleUpdateStaff = async (id, updates) => {
    try {
      const res = await fetch(`${API_BASE}/admin/staff/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Staff updated", "success");
        setEditingStaffId(null);
        setEditingStaff(null);
        loadCatalog();
      } else toast.push(data.message || "Failed to update staff", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update staff", "error");
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!confirm("Delete this staff member? This cannot be undone.")) return;
    try {
      const res = await fetch(`${API_BASE}/admin/staff/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Staff deleted", "success");
        loadCatalog();
      } else toast.push(data.message || "Failed to delete staff", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to delete staff", "error");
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

  useEffect(() => {
    loadBookings();
    loadCatalog();
    loadWalkInCustomers();
    loadUsers();
  }, []);

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/admin/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svcForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Service created", "success");
        setSvcForm({ key: "", name: "", duration: 60, price: 0 });
        loadCatalog();
      } else toast.push(data.message || "Failed", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to create service", "error");
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      // services input now accepts names; map them to keys using current services list
      const nameToKey = Object.fromEntries(
        services.map((s) => [s.name.toLowerCase(), s.key])
      );
      const selected = staffForm.services
        ? staffForm.services
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      const serviceKeys = selected.map((n) => nameToKey[n.toLowerCase()] || n);

      const payload = {
        staffId: staffForm.staffId,
        name: staffForm.name,
        services: serviceKeys,
      };
      const res = await fetch(`${API_BASE}/admin/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Staff created", "success");
        setStaffForm({ staffId: "", name: "", services: "" });
        loadCatalog();
      } else toast.push(data.message || "Failed", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to create staff", "error");
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      const token = currentUser?.token;

      if (!token) {
        toast.push(
          "Authentication token missing. Please log in again.",
          "error"
        );
        return;
      }

      console.log("Updating user role:", { userId, newRole, token: !!token });

      const res = await fetch(`${USER_API_BASE}/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      console.log("Role update response status:", res.status);
      const data = await res.json();
      console.log("Role update response data:", data);

      if (res.ok && data.success) {
        toast.push(`User role updated to ${newRole}`, "success");
        // Update the local users state immediately
        setUsers((prevUsers) =>
          prevUsers.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
        // Also reload from server to ensure consistency
        setTimeout(() => loadUsers(), 1000);
      } else {
        toast.push(
          data.message || `Failed to update user role: ${res.statusText}`,
          "error"
        );
        // Reload to revert the select back to original value
        loadUsers();
      }
    } catch (error) {
      console.error("Role update error:", error);
      toast.push("Failed to update user role: " + error.message, "error");
      loadUsers();
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
        <section className="mb-8">
          <h3 className="font-semibold mb-2">Create Service</h3>
          <form onSubmit={handleCreateService}>
            <table className="w-full border border-gray-300 text-left">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Key</th>
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Duration (min)</th>
                  <th className="border p-2">Cost</th>
                  <th className="border p-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2">
                    <input
                      placeholder="Key"
                      value={svcForm.key}
                      onChange={(e) =>
                        setSvcForm((s) => ({ ...s, key: e.target.value }))
                      }
                      className=" p-2 w-full"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      placeholder="Name"
                      value={svcForm.name}
                      onChange={(e) =>
                        setSvcForm((s) => ({ ...s, name: e.target.value }))
                      }
                      className=" p-2 w-full"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      placeholder="Duration"
                      type="number"
                      value={svcForm.duration}
                      onChange={(e) =>
                        setSvcForm((s) => ({
                          ...s,
                          duration: parseInt(e.target.value || 0),
                        }))
                      }
                      className=" p-2 w-full"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      placeholder="Price"
                      type="number"
                      value={svcForm.price}
                      onChange={(e) =>
                        setSvcForm((s) => ({
                          ...s,
                          price: parseFloat(e.target.value || 0),
                        }))
                      }
                      className=" p-2 w-full"
                    />
                  </td>
                  <td className="border p-2 text-center">
                    <button
                      type="submit"
                      className="bg-[#C59D5F] text-white px-4 py-2 rounded"
                    >
                      Create
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
        </section>

        <section className="mb-8">
          <h3 className="font-semibold mb-2">Create Staff</h3>
          <form onSubmit={handleCreateStaff}>
            <table className="w-full border border-gray-300 text-left">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Staff ID</th>
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Services (comma separated)</th>
                  <th className="border p-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2">
                    <input
                      placeholder="Staff ID"
                      value={staffForm.staffId}
                      onChange={(e) =>
                        setStaffForm((s) => ({ ...s, staffId: e.target.value }))
                      }
                      className=" p-2 w-full"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      placeholder="Name"
                      value={staffForm.name}
                      onChange={(e) =>
                        setStaffForm((s) => ({ ...s, name: e.target.value }))
                      }
                      className=" p-2 w-full"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      placeholder="Services (comma separated names)"
                      value={staffForm.services}
                      list="service-names"
                      onChange={(e) =>
                        setStaffForm((s) => ({
                          ...s,
                          services: e.target.value,
                        }))
                      }
                      className=" p-2 w-full"
                    />
                    <datalist id="service-names">
                      {services.map((s) => (
                        <option key={s.key} value={s.name} />
                      ))}
                    </datalist>
                  </td>
                  <td className="border p-2 text-center">
                    <button
                      type="submit"
                      className="bg-[#C59D5F] text-white px-4 py-2 rounded"
                    >
                      Create
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
        </section>

        <section className="mb-8">
          <h3 className="font-semibold mb-2">All Services</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border px-2 py-1">Key</th>
                  <th className="border px-2 py-1">Name</th>
                  <th className="border px-2 py-1">Duration</th>
                  <th className="border px-2 py-1">Price</th>
                </tr>
              </thead>
              <tbody>
                {services.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-400">
                      No services
                    </td>
                  </tr>
                )}
                {services.map((s) => {
                  const id = s._id || s.key;
                  const isEditing = editingServiceId === id;
                  return (
                    <tr key={id}>
                      <td className="border px-2 py-1 font-mono">{s.key}</td>
                      <td className="border px-2 py-1">
                        {isEditing ? (
                          <input
                            className="border p-1"
                            value={editingService?.name || ""}
                            onChange={(e) =>
                              setEditingService((st) => ({
                                ...st,
                                name: e.target.value,
                              }))
                            }
                          />
                        ) : (
                          s.name
                        )}
                      </td>
                      <td className="border px-2 py-1">
                        {isEditing ? (
                          <input
                            className="border p-1 w-20"
                            type="number"
                            value={editingService?.duration || 0}
                            onChange={(e) =>
                              setEditingService((st) => ({
                                ...st,
                                duration: parseInt(e.target.value || 0),
                              }))
                            }
                          />
                        ) : (
                          `${s.duration} min`
                        )}
                      </td>
                      <td className="border px-2 py-1">
                        {isEditing ? (
                          <input
                            className="border p-1 w-24"
                            type="number"
                            value={editingService?.price || 0}
                            onChange={(e) =>
                              setEditingService((st) => ({
                                ...st,
                                price: parseFloat(e.target.value || 0),
                              }))
                            }
                          />
                        ) : (
                          `$${s.price}`
                        )}
                      </td>
                      <td className="border px-2 py-1 text-right space-x-2">
                        {isEditing ? (
                          <>
                            <button
                              className="bg-green-500 text-white px-3 py-1 rounded"
                              onClick={() =>
                                handleUpdateService(id, editingService)
                              }
                            >
                              Save
                            </button>
                            <button
                              className="bg-gray-300 px-3 py-1 rounded"
                              onClick={() => {
                                setEditingServiceId(null);
                                setEditingService(null);
                              }}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="bg-[#C59D5F] text-white px-3 py-1 rounded mr-2"
                              onClick={() => {
                                setEditingServiceId(id);
                                setEditingService({
                                  name: s.name,
                                  duration: s.duration,
                                  price: s.price,
                                  key: s.key,
                                });
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded"
                              onClick={() => handleDeleteService(id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-8">
          <h3 className="font-semibold mb-2">All Staff</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border px-2 py-1">Staff ID</th>
                  <th className="border px-2 py-1">Name</th>
                  <th className="border px-2 py-1">Services</th>
                </tr>
              </thead>
              <tbody>
                {staff.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-gray-400">
                      No staff
                    </td>
                  </tr>
                )}
                {staff.map((st) => {
                  const id = st._id || st.staffId;
                  const isEditing = editingStaffId === id;
                  const serviceNameByKey = Object.fromEntries(
                    services.map((s) => [s.key, s.name])
                  );
                  const serviceNames = (st.services || []).map(
                    (k) => serviceNameByKey[k] || k
                  );
                  return (
                    <tr key={id}>
                      <td className="border px-2 py-1 font-mono">
                        {st.staffId}
                      </td>
                      <td className="border px-2 py-1">
                        {isEditing ? (
                          <input
                            className="border p-1"
                            value={editingStaff?.name || ""}
                            onChange={(e) =>
                              setEditingStaff((s) => ({
                                ...s,
                                name: e.target.value,
                              }))
                            }
                          />
                        ) : (
                          st.name
                        )}
                      </td>
                      <td className="border px-2 py-1">
                        {isEditing ? (
                          <input
                            className="border p-1"
                            value={(editingStaff?.services || []).join(", ")}
                            onChange={(e) =>
                              setEditingStaff((s) => ({
                                ...s,
                                services: e.target.value
                                  .split(",")
                                  .map((x) => x.trim()),
                              }))
                            }
                            placeholder="Services (comma separated names)"
                            list="service-names"
                          />
                        ) : (
                          serviceNames.join(", ")
                        )}
                      </td>
                      <td className="border px-2 py-1 text-right space-x-2">
                        {isEditing ? (
                          <>
                            <button
                              className="bg-green-500 text-white px-3 py-1 rounded"
                              onClick={() => {
                                // map names back to keys before saving
                                const nameToKey = Object.fromEntries(
                                  services.map((s) => [
                                    s.name.toLowerCase(),
                                    s.key,
                                  ])
                                );
                                const normalized = (
                                  editingStaff.services || []
                                ).map((n) => nameToKey[n.toLowerCase()] || n);
                                handleUpdateStaff(id, {
                                  ...editingStaff,
                                  services: normalized,
                                });
                              }}
                            >
                              Save
                            </button>
                            <button
                              className="bg-gray-300 px-3 py-1 rounded"
                              onClick={() => {
                                setEditingStaffId(null);
                                setEditingStaff(null);
                              }}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="bg-[#C59D5F] text-white px-3 py-1 rounded mr-2"
                              onClick={() => {
                                setEditingStaffId(id);
                                setEditingStaff({
                                  name: st.name,
                                  // prefill with names for editing UX
                                  services: serviceNames,
                                  staffId: st.staffId,
                                });
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded"
                              onClick={() => handleDeleteStaff(id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="font-semibold mb-2">Bookings</h3>
          <div className="space-y-2">
            {bookings.length === 0 && (
              <div className="text-gray-500">No bookings yet</div>
            )}
            {bookings.map((b) => {
              const serviceNameByKey = Object.fromEntries(
                services.map((s) => [s.key, s.name])
              );
              const svcName =
                serviceNameByKey[b.serviceId] || b.serviceName || b.serviceId;
              let userDisplay;
              if (b.guest || !b.userId) {
                userDisplay = `Guest${b.name ? ` (${b.name})` : ""}`;
              } else {
                userDisplay =
                  usersById[b.userId] || b.userName || b.userId || "Guest";
              }
              return (
                <div
                  key={b._id}
                  className="border rounded p-3 flex justify-between items-center"
                >
                  <div>
                    <div className="font-semibold">
                      {svcName} — {b.timeSlot} on{" "}
                      {new Date(b.date).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-600">
                      By: {userDisplay}
                    </div>
                    {b.guest && (
                      <div className="text-xs text-gray-500">
                        {b.email && (
                          <>
                            Email: {b.email} <br />
                          </>
                        )}
                        {b.phone && <>Phone: {b.phone}</>}
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-gray-700">
                    <select
                      value={b.status}
                      onChange={(e) =>
                        handleUpdateBookingStatus(b._id, e.target.value)
                      }
                      className="border p-1 rounded"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="font-semibold mb-2">
            Walk-in Customers (Cash Payments)
          </h3>
          <div className="space-y-2">
            {walkInCustomers.length === 0 && (
              <div className="text-gray-500">
                No walk-in payments recorded yet
              </div>
            )}
            {walkInCustomers.map((payment) => (
              <div
                key={payment._id}
                className="border rounded p-3 flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold">
                    {payment.clientName} — {payment.serviceTaken}
                  </div>
                  <div className="text-sm text-gray-600">
                    Recorded by: Staff ID {payment.staffId}
                  </div>
                </div>
                <div className="text-sm font-semibold text-green-600">
                  ${payment.amountReceived.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(payment.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-semibold mb-4">User Management (Assign Roles)</h3>
          {users.length === 0 ? (
            <div className="bg-yellow-50 p-4 rounded border border-yellow-200 text-yellow-800">
              <p className="font-semibold">No users loaded yet</p>
              <p className="text-sm mt-2">
                Check browser console for errors. Make sure:
              </p>
              <ul className="text-sm list-disc list-inside mt-2">
                <li>User Service is running on {USER_API_BASE}</li>
                <li>You are logged in as Admin</li>
                <li>There are users in the database</li>
              </ul>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="text-left p-3 font-semibold">Name</th>
                    <th className="text-left p-3 font-semibold">Email</th>
                    <th className="text-left p-3 font-semibold">Phone</th>
                    <th className="text-left p-3 font-semibold">Role</th>
                    <th className="text-center p-3 font-semibold">
                      Change Role
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{user.name}</td>
                      <td className="p-3 text-sm text-gray-600">
                        {user.email}
                      </td>
                      <td className="p-3 text-sm text-gray-600">
                        {user.phone}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded text-xs font-semibold ${
                            user.role === "Admin"
                              ? "bg-red-100 text-red-800"
                              : user.role === "Staff"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <select
                          value={user.role}
                          onChange={(e) =>
                            handleUpdateUserRole(user._id, e.target.value)
                          }
                          className="border border-gray-300 rounded px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Customer">Customer</option>
                          <option value="Staff">Staff</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
