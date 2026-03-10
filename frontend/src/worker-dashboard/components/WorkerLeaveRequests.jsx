import React from "react";
import { THEME } from "../../config/theme";

const WorkerLeaveRequests = ({ leaveRequests, loading, onOpenLeaveModal }) => {
  const getStatusColor = (status) => {
    const colors = {
      Pending: { bg: "#fef3c7", text: "#92400e" },
      Approved: { bg: "#dcfce7", text: "#166534" },
      Rejected: { bg: "#fee2e2", text: "#991b1b" },
    };
    return colors[status] || { bg: "#f3f4f6", text: "#6b7280" };
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: 700,
              color: "#1F2937",
              marginBottom: "4px",
            }}
          >
            Leave Requests
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              color: "#6B7280",
            }}
          >
            Request and track your leave days
          </p>
        </div>
        <button
          onClick={onOpenLeaveModal}
          style={{
            padding: "10px 20px",
            backgroundColor: THEME.SECONDARY,
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "14px",
            fontFamily: "Poppins, sans-serif",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = THEME.PRIMARY_DARK;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = THEME.SECONDARY;
          }}
        >
          + Request Leave
        </button>
      </div>

      {/* Leave Requests List */}
      <div>
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#6B7280",
            }}
          >
            <p style={{ margin: 0 }}>Loading leave requests...</p>
          </div>
        ) : leaveRequests.length === 0 ? (
          <div
            style={{
              backgroundColor: THEME.BG_PRIMARY,
              border: `1px solid #e5e5e5`,
              borderRadius: "12px",
              padding: "40px 20px",
              textAlign: "center",
              color: "#6B7280",
            }}
            className="shadow-md transition-shadow duration-300"
          >
            <p style={{ margin: 0 }}>
              No leave requests yet. Click "Request Leave" to submit one.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gap: "12px",
            }}
          >
            {leaveRequests.map((leave) => (
              <div
                key={leave._id}
                style={{
                  backgroundColor: THEME.BG_PRIMARY,
                  border: `1px solid #e5e5e5`,
                  borderRadius: "12px",
                  padding: "16px",
                }}
                className="shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: "16px",
                    marginBottom: "12px",
                    alignItems: "start",
                  }}
                >
                  <div>
                    <h4
                      style={{
                        margin: "0 0 4px 0",
                        fontSize: "16px",
                        fontWeight: 700,
                        color: "#1F2937",
                      }}
                    >
                      {leave.leaveType} Leave
                    </h4>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "13px",
                        color: "#6B7280",
                      }}
                    >
                      {new Date(leave.leaveDate).toLocaleDateString()} •{" "}
                      {leave.duration} day{leave.duration !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <span
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: 600,
                      backgroundColor: getStatusColor(leave.status).bg,
                      color: getStatusColor(leave.status).text,
                    }}
                  >
                    {leave.status}
                  </span>
                </div>
                {leave.reason && (
                  <p
                    style={{
                      margin: "12px 0 0 0",
                      fontSize: "13px",
                      color: "#6B7280",
                      lineHeight: 1.5,
                      padding: "12px",
                      backgroundColor: THEME.BG_LIGHT,
                      borderRadius: "6px",
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>Reason:</span>{" "}
                    {leave.reason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerLeaveRequests;
