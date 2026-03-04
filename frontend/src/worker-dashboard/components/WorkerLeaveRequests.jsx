import React, { useState } from "react";
import { THEME } from "../../config/theme";

const WorkerLeaveRequests = ({
  leaveRequests,
  loading,
  onSubmitLeave,
  leaveForm,
  onLeaveFormChange,
  onShowLeaveRequest,
}) => {
  const [showForm, setShowForm] = useState(false);

  const getStatusColor = (status) => {
    const colors = {
      Pending: { bg: "#fef3c7", text: "#92400e" },
      Approved: { bg: "#dcfce7", text: "#166534" },
      Rejected: { bg: "#fee2e2", text: "#991b1b" },
    };
    return colors[status] || { bg: "#f3f4f6", text: "#6b7280" };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmitLeave) {
      onSubmitLeave();
      setShowForm(false);
    }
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
              color: "#1f2937",
              marginBottom: "4px",
            }}
          >
            Leave Requests
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              color: "#6b7280",
            }}
          >
            Request and track your leave days
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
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
          {showForm ? "Cancel" : "+ Request Leave"}
        </button>
      </div>

      {/* Request Form */}
      {showForm && (
        <div
          style={{
            backgroundColor: THEME.BG_PRIMARY,
            border: `1px solid #e5e5e5`,
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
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
            Submit Leave Request
          </h3>
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "16px",
                marginBottom: "16px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#1f2937",
                  }}
                >
                  Leave Date *
                </label>
                <input
                  type="date"
                  value={leaveForm.leaveDate}
                  onChange={(e) =>
                    onLeaveFormChange("leaveDate", e.target.value)
                  }
                  required
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: `1px solid #d1d5db`,
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#1f2937",
                  }}
                >
                  Duration (Days) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={leaveForm.duration}
                  onChange={(e) =>
                    onLeaveFormChange("duration", e.target.value)
                  }
                  required
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: `1px solid #d1d5db`,
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#1f2937",
                  }}
                >
                  Leave Type *
                </label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) =>
                    onLeaveFormChange("leaveType", e.target.value)
                  }
                  required
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: `1px solid #d1d5db`,
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                    backgroundColor: THEME.BG_PRIMARY,
                  }}
                >
                  <option value="Casual">Casual</option>
                  <option value="Sick">Sick</option>
                  <option value="Personal">Personal</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#1f2937",
                }}
              >
                Reason
              </label>
              <textarea
                value={leaveForm.reason}
                onChange={(e) => onLeaveFormChange("reason", e.target.value)}
                placeholder="Explain the reason for your leave..."
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: `1px solid #d1d5db`,
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontFamily: "Poppins, sans-serif",
                  boxSizing: "border-box",
                  minHeight: "100px",
                  resize: "vertical",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "flex-end",
              }}
            >
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#f3f4f6",
                  color: "#1f2937",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "14px",
                  fontFamily: "Poppins, sans-serif",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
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
                }}
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Leave Requests List */}
      <div>
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#9ca3af",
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
              color: "#9ca3af",
            }}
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
                  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
                }}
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
                        color: "#1f2937",
                      }}
                    >
                      {leave.leaveType} Leave
                    </h4>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "13px",
                        color: "#6b7280",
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
                      color: "#6b7280",
                      lineHeight: 1.5,
                      padding: "12px",
                      backgroundColor: "#f9fafb",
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
