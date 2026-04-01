import React from "react";
import { format } from "date-fns";

const MultipleBookingsModal = ({
  open,
  bookings = [],
  selectedDate,
  onClose,
  onSelectBooking,
}) => {
  if (!open || !bookings || bookings.length === 0) return null;

  // Get the date to display
  const displayDate = selectedDate
    ? format(new Date(selectedDate), "MMMM d, yyyy")
    : "Bookings";

  return (
    <>
      {/* Backdrop overlay - dark background poora screen ko cover karay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.85)",
          zIndex: 999,
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          animation: "fadeIn 0.3s ease-out",
        }}
      />

      {/* Modal container - center mein display hoga */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1001,
          width: "90%",
          maxWidth: "600px",
          maxHeight: "80vh",
          backgroundColor: "white",
          borderRadius: "12px",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: "slideIn 0.3s ease-out",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#fafafa",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: "20px",
                fontWeight: 700,
                color: "#1f2937",
              }}
            >
              Bookings for {displayDate}
            </h2>
            <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#666" }}>
              {bookings.length} booking{bookings.length !== 1 ? "s" : ""} on
              this date
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#999",
              fontSize: "20px",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#333")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#999")}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Bookings List - scrollable */}
        <div
          style={{
            padding: "16px",
            overflowY: "auto",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {bookings.map((event, idx) => {
            const booking = event.resource?.booking || {};
            const serviceName = event.resource?.serviceName || "Service";
            const staffName = event.resource?.staffName || "Staff";
            const userName = event.title?.split("—")[0]?.trim() || "Guest";
            const startTime = format(event.start, "h:mm a");
            const endTime = format(event.end, "h:mm a");
            const status = booking.status || "Pending";

            return (
              <div
                key={idx}
                onClick={() => {
                  onSelectBooking && onSelectBooking(event);
                  onClose();
                }}
                style={{
                  padding: "14px",
                  backgroundColor: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  borderLeftWidth: "4px",
                  borderLeftColor: event.resource?.staffColor || "#999",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#f0f4ff";
                  e.currentTarget.style.borderColor = "#d1d5db";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.08)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#f9fafb";
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "start",
                    gap: "8px",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        color: "#1f2937",
                        fontSize: "15px",
                        marginBottom: "6px",
                      }}
                    >
                      {serviceName}
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#666",
                        marginBottom: "4px",
                      }}
                    >
                      👤 {userName}
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#666",
                        marginBottom: "4px",
                      }}
                    >
                      👨‍💼 {staffName}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#999",
                        fontWeight: 500,
                      }}
                    >
                      🕐 {startTime} - {endTime}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: "60px",
                    }}
                  >
                    <span
                      style={{
                        minWidth: "60px",
                        padding: "4px 8px",
                        fontSize: "12px",
                        fontWeight: 600,
                        borderRadius: "6px",
                        textAlign: "center",
                        backgroundColor:
                          status === "Confirmed"
                            ? "#d1fae5"
                            : status === "Cancelled"
                              ? "#fee2e2"
                              : "#fef3c7",
                        color:
                          status === "Confirmed"
                            ? "#065f46"
                            : status === "Cancelled"
                              ? "#7f1d1d"
                              : "#92400e",
                      }}
                    >
                      {status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #e5e7eb",
            textAlign: "right",
            backgroundColor: "#fafafa",
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "10px 20px",
              backgroundColor: "#f3f4f6",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 600,
              color: "#1f2937",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#e5e7eb";
              e.currentTarget.style.borderColor = "#d1d5db";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
};

export default MultipleBookingsModal;
