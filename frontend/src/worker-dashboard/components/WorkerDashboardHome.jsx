import React from "react";
import { THEME } from "../../config/theme";

const WorkerDashboardHome = ({ staffUser, staffBookings, loading }) => {
  // Calculate stats
  const completedBookings = staffBookings.filter(
    (b) => b.status === "Completed",
  ).length;
  const todayBookings = staffBookings.filter((b) => {
    const bookingDate = new Date(b.date).toDateString();
    const today = new Date().toDateString();
    return bookingDate === today;
  }).length;
  const totalEarnings = staffBookings
    .filter((b) => b.status === "Completed")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const StatCard = ({ icon, title, value, color }) => (
    <div
      style={{
        backgroundColor: THEME.BG_PRIMARY,
        border: `1px solid #e5e5e5`,
        borderRadius: "12px",
        padding: "20px",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        display: "flex",
        alignItems: "center",
        gap: "16px",
      }}
    >
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "12px",
          backgroundColor: `${color}15`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: color,
          fontSize: "28px",
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{
            fontSize: "12px",
            color: "#9ca3af",
            fontWeight: 500,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: "24px",
            fontWeight: 700,
            color: "#1f2937",
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      {/* Welcome Section */}
      <div
        style={{
          backgroundColor: `linear-gradient(135deg, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
          borderRadius: "12px",
          padding: "32px",
          color: "white",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "28px",
            fontWeight: 700,
            marginBottom: "8px",
          }}
        >
          Welcome back, {staffUser?.name?.split(" ")[0]}! 👋
        </h2>
        <p
          style={{
            margin: 0,
            fontSize: "14px",
            opacity: 0.9,
          }}
        >
          Here's your performance overview for today
        </p>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
        }}
      >
        <StatCard
          icon="📅"
          title="Today's Bookings"
          value={todayBookings}
          color={THEME.SECONDARY}
        />
        <StatCard
          icon="✅"
          title="Completed Services"
          value={completedBookings}
          color="#10b981"
        />
        <StatCard
          icon="💰"
          title="Total Earnings"
          value={`₹${totalEarnings.toFixed(0)}`}
          color="#8b5cf6"
        />
        <StatCard
          icon="📊"
          title="Total Bookings"
          value={staffBookings.length}
          color="#0ea5e9"
        />
      </div>

      {/* Recent Bookings */}
      <div
        style={{
          backgroundColor: THEME.BG_PRIMARY,
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        }}
      >
        <h3
          style={{
            margin: "0 0 16px 0",
            fontSize: "18px",
            fontWeight: 700,
            color: "#1f2937",
          }}
        >
          Recent Bookings
        </h3>
        {loading ? (
          <div
            style={{ textAlign: "center", padding: "20px", color: "#9ca3af" }}
          >
            Loading...
          </div>
        ) : staffBookings.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#9ca3af",
            }}
          >
            <p style={{ margin: 0 }}>No bookings yet</p>
          </div>
        ) : (
          <div
            style={{
              overflowX: "auto",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: `1px solid #e5e5e5`,
                  }}
                >
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6b7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Customer
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6b7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Service
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6b7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Status
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6b7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {staffBookings.slice(0, 5).map((booking) => (
                  <tr
                    key={booking._id}
                    style={{
                      borderBottom: `1px solid #f3f4f6`,
                    }}
                  >
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        color: "#1f2937",
                      }}
                    >
                      {booking.customerName || "N/A"}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        color: "#1f2937",
                      }}
                    >
                      {booking.serviceName || "N/A"}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                      }}
                    >
                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: 600,
                          backgroundColor:
                            booking.status === "Completed"
                              ? "#dcfce7"
                              : booking.status === "In-Service"
                                ? "#bfdbfe"
                                : booking.status === "Pending"
                                  ? "#fef3c7"
                                  : "#fee2e2",
                          color:
                            booking.status === "Completed"
                              ? "#166534"
                              : booking.status === "In-Service"
                                ? "#1e40af"
                                : booking.status === "Pending"
                                  ? "#92400e"
                                  : "#991b1b",
                        }}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: THEME.SECONDARY,
                      }}
                    >
                      ₹{booking.totalPrice || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerDashboardHome;
