import React, { useState } from "react";
import { THEME } from "../../config/theme";
import PaymentLink from "./PaymentLink";
import CardPayment from "./CardPayment";
import CashPayment from "./CashPayment";
import { DollarSign, Clock, CheckCircle } from "lucide-react";

const WorkerPayments = ({
  walkInPayments,
  loading,
  currentUser,
  onPaymentSuccess,
  services,
}) => {
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const totalCollected = walkInPayments.reduce(
    (sum, p) => sum + (p.amount || 0),
    0,
  );
  const pendingPayments = walkInPayments.filter(
    (p) => p.status === "Pending",
  ).length;
  const completedPayments = walkInPayments.filter(
    (p) => p.status === "Completed" || p.status === "Paid",
  ).length;

  const StatCard = ({ icon, title, value, color }) => (
    <div
      style={{
        backgroundColor: THEME.BG_PRIMARY,
        border: `1px solid #e5e5e5`,
        borderRadius: "12px",
        padding: "20px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
      }}
      className="shadow-md hover:shadow-lg transition-shadow duration-300"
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
        }}
      >
        {React.isValidElement(icon) ? (
          icon
        ) : (
          <span style={{ fontSize: "28px" }}>{icon}</span>
        )}
      </div>
      <div>
        <div
          style={{
            fontSize: "12px",
            color: "#6B7280",
            fontWeight: 500,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: "24px",
            fontWeight: 700,
            color: "#1F2937",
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
      {/* Header */}
      <div>
        <h2
          style={{
            margin: "0 0 4px 0",
            fontSize: "24px",
            fontWeight: 700,
            color: "#1F2937",
          }}
        >
          Payments
        </h2>
        <p
          style={{
            margin: 0,
            fontSize: "14px",
            color: "#6B7280",
          }}
        >
          Track walk-in payments and commission
        </p>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
        }}
      >
        <StatCard
          icon={<DollarSign size={28} />}
          title="Total Collected"
          value={`$${totalCollected.toFixed(0)}`}
          color={THEME.SECONDARY}
        />
        <StatCard
          icon={<Clock size={28} />}
          title="Pending Payments"
          value={pendingPayments}
          color="#f59e0b"
        />
        <StatCard
          icon={<CheckCircle size={28} />}
          title="Completed"
          value={completedPayments}
          color="#10b981"
        />
      </div>

      {/* Payment Form */}
      <div
        style={{
          backgroundColor: THEME.BG_PRIMARY,
          border: `1px solid #e5e5e5`,
          borderRadius: "12px",
          padding: "24px",
        }}
        className="shadow-md hover:shadow-lg transition-shadow duration-300"
      >
        <h3
          style={{
            margin: "0 0 16px 0",
            fontSize: "18px",
            fontWeight: 700,
            color: "#1F2937",
          }}
        >
          Record Payment
        </h3>

        {/* Payment Method Tabs */}
        <div
          style={{
            display: "flex",
            gap: "4px",
            marginBottom: "20px",
            borderBottom: `1px solid ${THEME.SECONDARY}20`,
            overflowX: "auto",
          }}
        >
          {[
            { id: "cash", label: "Cash Payment" },
            { id: "card", label: "Card Payment" },
            { id: "link", label: "Payment Link" },
          ].map((method) => (
            <button
              key={method.id}
              onClick={() => setPaymentMethod(method.id)}
              style={{
                padding: "12px 16px",
                border: "none",
                background: "none",
                color:
                  paymentMethod === method.id ? THEME.SECONDARY : "#6B7280",
                fontWeight: paymentMethod === method.id ? 600 : 500,
                fontSize: "14px",
                fontFamily: "Poppins, sans-serif",
                cursor: "pointer",
                borderBottom:
                  paymentMethod === method.id
                    ? `2px solid ${THEME.SECONDARY}`
                    : "none",
                transition: "all 0.2s ease",
              }}
            >
              {method.label}
            </button>
          ))}
        </div>

        {/* Payment Method Content */}
        {paymentMethod === "cash" && (
          <CashPayment
            staffId={currentUser?.staffId || currentUser?.id}
            currentUser={currentUser}
            services={services}
            onPaymentSuccess={() => {
              setPaymentMethod("cash");
              if (onPaymentSuccess) {
                onPaymentSuccess();
              }
            }}
          />
        )}
        {paymentMethod === "card" && (
          <CardPayment
            staffId={currentUser?.staffId || currentUser?.id}
            currentUser={currentUser}
            services={services}
            onPaymentSuccess={() => {
              setPaymentMethod("card");
              if (onPaymentSuccess) {
                onPaymentSuccess();
              }
            }}
          />
        )}
        {paymentMethod === "link" && (
          <PaymentLink
            staffId={currentUser?.staffId || currentUser?.id}
            currentUser={currentUser}
            services={services}
            onPaymentSuccess={() => {
              setPaymentMethod("link");
              if (onPaymentSuccess) {
                onPaymentSuccess();
              }
            }}
          />
        )}
      </div>

      {/* Payment History */}
      <div
        style={{
          backgroundColor: THEME.BG_PRIMARY,
          border: `1px solid #e5e5e5`,
          borderRadius: "12px",
          padding: "24px",
        }}
        className="shadow-md hover:shadow-lg transition-shadow duration-300"
      >
        <h3
          style={{
            margin: "0 0 16px 0",
            fontSize: "18px",
            fontWeight: 700,
            color: "#1F2937",
          }}
        >
          Payment History
        </h3>

        {loading ? (
          <div
            style={{ textAlign: "center", padding: "20px", color: "#6B7280" }}
          >
            Loading...
          </div>
        ) : walkInPayments.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "30px 20px",
              color: "#6B7280",
            }}
          >
            <p style={{ margin: 0 }}>No payments recorded yet</p>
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
                    borderBottom: "1px solid #e5e5e5",
                  }}
                >
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6B7280",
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
                      color: "#6B7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Amount
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6B7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Method
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#6B7280",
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
                      color: "#6B7280",
                      textTransform: "uppercase",
                    }}
                  >
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {walkInPayments.slice(0, 10).map((payment) => (
                  <tr
                    key={payment._id}
                    style={{
                      borderBottom: `1px solid ${THEME.SECONDARY}10`,
                    }}
                  >
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        color: "#1F2937",
                      }}
                    >
                      {payment.customerName || "Walk-In"}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        fontWeight: 700,
                        color: THEME.SECONDARY,
                      }}
                    >
                      ${payment.amount || 0}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        color: "#6B7280",
                      }}
                    >
                      {payment.paymentMethod || "Cash"}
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
                            payment.status === "Paid" ||
                            payment.status === "Completed"
                              ? "#dcfce7"
                              : "#fef3c7",
                          color:
                            payment.status === "Paid" ||
                            payment.status === "Completed"
                              ? "#166534"
                              : "#92400e",
                        }}
                      >
                        {payment.status || "Pending"}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        fontSize: "14px",
                        color: "#6B7280",
                      }}
                    >
                      {new Date(payment.createdAt).toLocaleDateString()}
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

export default WorkerPayments;
