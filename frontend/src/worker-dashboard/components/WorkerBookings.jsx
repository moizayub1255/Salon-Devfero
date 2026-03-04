import React, { useState } from "react";
import { THEME } from "../../config/theme";

const WorkerBookings = ({
  staffBookings,
  loading,
  onUpdateStatus,
  onOpenConsumption,
}) => {
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  const STATUSES = [
    "Pending",
    "Confirmed",
    "Checked-In",
    "In-Service",
    "Completed",
    "Cancelled",
    "No-Show",
  ];

  // Filter bookings
  const filteredBookings = staffBookings.filter(
    (b) => filterStatus === "all" || b.status === filterStatus,
  );

  // Sort bookings
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    if (sortBy === "date") {
      return new Date(b.date) - new Date(a.date);
    }
    return 0;
  });

  const getStatusColor = (status) => {
    const colors = {
      Pending: { bg: "#fef3c7", text: "#92400e" },
      Confirmed: { bg: "#dbeafe", text: "#1e40af" },
      "Checked-In": { bg: "#c7d2fe", text: "#312e81" },
      "In-Service": { bg: "#bfdbfe", text: "#1e40af" },
      Completed: { bg: "#dcfce7", text: "#166534" },
      Cancelled: { bg: "#fee2e2", text: "#991b1b" },
      "No-Show": { bg: "#f5f3ff", text: "#6b21a8" },
    };
    return colors[status] || { bg: "#f3f4f6", text: "#6b7280" };
  };

  const BookingCard = ({ booking }) => (
    <div
      style={{
        backgroundColor: THEME.BG_PRIMARY,
        border: `1px solid #e5e5e5`,
        borderRadius: "12px",
        padding: "16px",
        marginBottom: "12px",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.05)";
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: "16px",
          marginBottom: "12px",
        }}
      >
        <div>
          <h4
            style={{
              margin: "0 0 4px 0",
              fontSize: "16px",
              fontWeight: 700,
              color: "#1f2937",
            }}
          >
            {booking.serviceName || "Service"}
          </h4>
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              color: "#6b7280",
            }}
          >
            Customer: {booking.customerName || "N/A"}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <span
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: 600,
              backgroundColor: getStatusColor(booking.status).bg,
              color: getStatusColor(booking.status).text,
            }}
          >
            {booking.status}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: "12px",
          marginBottom: "12px",
          fontSize: "13px",
          color: "#6b7280",
        }}
      >
        <div>
          <span style={{ fontWeight: 600, color: "#1f2937" }}>
            {new Date(booking.date).toLocaleDateString()}
          </span>
        </div>
        <div>
          <span style={{ fontWeight: 600, color: "#1f2937" }}>
            {booking.startTime || "N/A"}
          </span>
        </div>
        <div>
          <span style={{ fontWeight: 700, color: THEME.SECONDARY }}>
            ₹{booking.totalPrice || 0}
          </span>
        </div>
      </div>

      {/* Status Update */}
      <div
        style={{
          borderTop: `1px solid #e5e5e5`,
          paddingTop: "12px",
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        <select
          value={booking.status}
          onChange={(e) => {
            const newStatus = e.target.value;
            if (onUpdateStatus) {
              onUpdateStatus(booking._id, newStatus);
            }
          }}
          style={{
            flex: 1,
            minWidth: "140px",
            padding: "8px 12px",
            border: `1px solid #d1d5db`,
            borderRadius: "6px",
            fontSize: "12px",
            fontFamily: "Poppins, sans-serif",
            backgroundColor: THEME.BG_PRIMARY,
            color: "#1f2937",
            cursor: "pointer",
          }}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        {booking.status === "In-Service" && onOpenConsumption && (
          <button
            onClick={() => onOpenConsumption(booking)}
            style={{
              padding: "8px 16px",
              backgroundColor: `${THEME.SECONDARY}15`,
              color: THEME.SECONDARY,
              border: `1px solid ${THEME.SECONDARY}30`,
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "12px",
              fontFamily: "Poppins, sans-serif",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${THEME.SECONDARY}25`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = `${THEME.SECONDARY}15`;
            }}
          >
            Use Inventory
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "24px",
            fontWeight: 700,
            color: "#1f2937",
          }}
        >
          My Bookings
        </h2>
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: "8px 12px",
              border: `1px solid #d1d5db`,
              borderRadius: "6px",
              fontSize: "13px",
              fontFamily: "Poppins, sans-serif",
              backgroundColor: THEME.BG_PRIMARY,
              color: "#1f2937",
              cursor: "pointer",
            }}
          >
            <option value="all">All Status</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bookings List */}
      <div>
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#9ca3af",
            }}
          >
            <p style={{ margin: 0 }}>Loading bookings...</p>
          </div>
        ) : sortedBookings.length === 0 ? (
          <div
            style={{
              backgroundColor: THEME.BG_PRIMARY,
              border: `1px solid #e5e5e5`,
              borderRadius: "12px",
              padding: "40px 20px",
              textAlign: "center",
              color: "#9ca3af",
            }}
          >
            <p style={{ margin: 0 }}>
              No bookings found
              {filterStatus !== "all" && ` with status "${filterStatus}"`}
            </p>
          </div>
        ) : (
          <div>
            <div
              style={{
                fontSize: "12px",
                color: "#6b7280",
                marginBottom: "12px",
                fontWeight: 600,
              }}
            >
              Showing {sortedBookings.length} booking
              {sortedBookings.length !== 1 ? "s" : ""}
            </div>
            {sortedBookings.map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerBookings;
