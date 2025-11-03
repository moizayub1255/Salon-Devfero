import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";

const API_BASE =
  import.meta.env.VITE_BOOKING_API || "http://localhost:4001/api";

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const toast = useToast();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return; // not logged in
    const u = JSON.parse(stored);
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
  }, []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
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
          {bookings.map((b) => (
            <div key={b._id} className="border rounded p-3">
              <div className="flex justify-between">
                <div>
                  <div className="font-semibold">{b.serviceId}</div>
                  <div className="text-sm text-gray-600">
                    {new Date(b.date).toLocaleDateString()} — {b.timeSlot}
                  </div>
                </div>
                <div className="text-sm">{b.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default UserDashboard;
