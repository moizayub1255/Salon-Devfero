import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";
import EditProfile from "../components/EditProfile";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return; // not logged in
    const u = JSON.parse(stored);
    // Load bookings
    fetch(`${API_BASE}/bookings?userId=${encodeURIComponent(u.id)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setBookings(data.data.bookings || []);
        else toast.push("Failed to load bookings", "error");
      })
      .catch((e) => {
        console.error(e);
        toast.push("Failed to load bookings", "error");
      });
    // Load services for name mapping
    fetch(`${API_BASE}/services`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const svcData = res.data.services;
          const normalizedServices = Array.isArray(svcData)
            ? svcData.map((s) => ({ key: s.key, name: s.name || s.key }))
            : Object.keys(svcData || {}).map((k) => ({
                key: k,
                name: svcData[k].name || k,
              }));
          setServices(normalizedServices);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-end mb-4">
          <button
            className="px-3 py-1 border rounded bg-white"
            onClick={() => setShowEdit((s) => !s)}
          >
            {showEdit ? "Close Edit" : "Edit Profile"}
          </button>
        </div>
        {showEdit && (
          <div className="mb-6">
            <EditProfile
              initialUser={JSON.parse(localStorage.getItem("user") || "null")}
            />
          </div>
        )}
        <h2 className="text-2xl font-bold mb-4">My Bookings</h2>
        {!localStorage.getItem("user") && (
          <div className="p-4 bg-yellow-50 border rounded">
            You are not logged in. Bookings made while not logged in won't
            appear here.
          </div>
        )}

        <div className="mt-4 space-y-3">
          {bookings.length === 0 && (
            <div className="text-gray-500">No bookings found</div>
          )}
          {bookings.map((b) => {
            const nameByKey = Object.fromEntries(
              services.map((s) => [s.key, s.name])
            );
            const svcName =
              nameByKey[b.serviceId] || b.serviceName || b.serviceId;
            const appointment = new Date(
              `${new Date(b.date).toDateString()} ${b.timeSlot}`
            );
            const hoursLeft =
              (appointment.getTime() - Date.now()) / (1000 * 60 * 60);
            const canCancel =
              b.status !== "Cancelled" &&
              b.status !== "Completed" &&
              hoursLeft >= 3;
            const onCancel = async () => {
              if (!confirm("Are you sure you want to cancel this booking?"))
                return;
              try {
                setLoading(true);
                const res = await fetch(`${API_BASE}/bookings/${b._id}`, {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    reason: "User requested cancellation",
                  }),
                });
                const data = await res.json();
                if (data.success) {
                  toast.push("Booking cancelled", "success");
                  // Refresh list locally
                  setBookings((prev) =>
                    prev.map((x) =>
                      x._id === b._id ? { ...x, status: "Cancelled" } : x
                    )
                  );
                } else {
                  toast.push(
                    data.message || "Failed to cancel booking",
                    "error"
                  );
                }
              } catch (e) {
                console.error(e);
                toast.push("Failed to cancel booking", "error");
              } finally {
                setLoading(false);
              }
            };

            return (
              <div key={b._id} className="border rounded p-3">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{svcName}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(b.date).toLocaleDateString()} — {b.timeSlot}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sm">{b.status}</div>
                    {canCancel && (
                      <button
                        className="px-3 py-1 rounded disabled:opacity-50"
                        style={{
                          color: "#732E9B",
                          border: "1px solid #732E9B",
                        }}
                        onClick={onCancel}
                        disabled={loading}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default UserDashboard;
