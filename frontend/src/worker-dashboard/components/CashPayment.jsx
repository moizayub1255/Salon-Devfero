import React, { useState } from "react";
import { useToast } from "../../components/Toast";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

export const CashPayment = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    serviceTaken: "",
    amountReceived: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.clientName.trim()) {
      toast.push("Please enter client name", "error");
      return;
    }
    if (!formData.serviceTaken.trim()) {
      toast.push("Please enter service taken", "error");
      return;
    }
    if (!formData.amountReceived || parseFloat(formData.amountReceived) <= 0) {
      toast.push("Please enter a valid amount", "error");
      return;
    }

    try {
      setLoading(true);

      // Get staff ID from localStorage
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.id) {
        toast.push("User not logged in", "error");
        return;
      }

      // Use staffId if available, otherwise use userId
      const staffId = user.staffId || user.id;

      const payload = {
        staffId: staffId,
        clientName: formData.clientName.trim(),
        serviceTaken: formData.serviceTaken.trim(),
        amountReceived: parseFloat(formData.amountReceived),
      };

      const res = await fetch(`${API_BASE}/walk-in-payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        toast.push("Cash payment recorded and admin notified.", "success");
        // Reset form
        setFormData({
          clientName: "",
          serviceTaken: "",
          amountReceived: "",
        });
      } else {
        toast.push(data.message || "Failed to record payment", "error");
      }
    } catch (error) {
      console.error(error);
      toast.push("Failed to record payment", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition">
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-green-100 p-3 rounded-full">
          <svg
            className="w-6 h-6 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Cash Payment</h3>
      </div>
      <p className="text-gray-600 mb-6">
        Record cash payment from walk-in clients. All details will be saved and
        notified to admin.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Client Name *
          </label>
          <input
            type="text"
            name="clientName"
            value={formData.clientName}
            onChange={handleChange}
            placeholder="Enter client name"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Service Taken *
          </label>
          <input
            type="text"
            name="serviceTaken"
            value={formData.serviceTaken}
            onChange={handleChange}
            placeholder="Enter service name"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount Received ($) *
          </label>
          <input
            type="number"
            name="amountReceived"
            value={formData.amountReceived}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded transition"
        >
          {loading ? "Recording..." : "Record Cash Payment"}
        </button>
      </form>
    </div>
  );
};

export default CashPayment;
