import React from "react";
import "./AdminPayments.css";
import { useEffect } from "react";
import { COLORS } from "../../config/theme";
import {
  FaFileInvoiceDollar,
  FaDownload,
  FaPrint,
  FaShareAlt,
  FaCopy,
} from "react-icons/fa";
import { MdPayment } from "react-icons/md";

const dummyPayments = [
  {
    user: "John Doe",
    amount: 120.5,
    date: "2026-02-01",
    type: "Booking",
    id: 1,
    details: "Haircut & Styling",
    email: "john.doe@example.com",
    status: "Paid",
    paymentMethod: "Credit Card",
    // Added subtotal and tax for new structure
    subtotal: 110,
    tax: 10.5,
  },
  {
    user: "Jane Smith",
    amount: 75.0,
    date: "2026-01-28",
    type: "Inventory",
    id: 2,
    details: "Shampoo Purchase",
    email: "jane.smith@example.com",
    status: "Paid",
    paymentMethod: "PayPal",
    // Added subtotal and tax for new structure
    subtotal: 68.18,
    tax: 6.82,
  },
  {
    user: "Alex Johnson",
    amount: 200.0,
    date: "2026-01-25",
    type: "Booking",
    id: 3,
    details: "Bridal Makeup Package",
    email: "alex.j@example.com",
    status: "Paid",
    paymentMethod: "Bank Transfer",
    // Added subtotal and tax for new structure
    subtotal: 181.82,
    tax: 18.18,
  },
  {
    user: "Emily Brown",
    amount: 50.0,
    date: "2026-01-20",
    type: "Inventory",
    id: 4,
    details: "Conditioner Purchase",
    email: "emily.b@example.com",
    status: "Paid",
    paymentMethod: "Cash",
    // Added subtotal and tax for new structure
    subtotal: 45.45,
    tax: 4.55,
  },
];

const AdminPayments = () => {
  // Set CSS variables for theme colors on mount
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--admin-bg", COLORS.ADMIN_TAB_BG);
    root.style.setProperty("--admin-primary", COLORS.PRIMARY);
    root.style.setProperty("--admin-primary-dark", COLORS.PRIMARY_DARK);
    root.style.setProperty("--admin-primary-light", COLORS.PRIMARY_LIGHT);
    root.style.setProperty("--admin-secondary", COLORS.SECONDARY);
    root.style.setProperty("--admin-secondary-light", COLORS.SECONDARY_LIGHT);
    root.style.setProperty("--admin-btn", COLORS.ADMIN_BUTTON_COLOR);
    root.style.setProperty("--admin-bg-light", COLORS.BG_LIGHT);
    root.style.setProperty("--admin-bg-primary", COLORS.BG_PRIMARY);
  }, []);
  const [payments] = React.useState(dummyPayments);
  const [showInvoice, setShowInvoice] = React.useState(false);
  const [selectedPayment, setSelectedPayment] = React.useState(null);

  const handleInvoice = (payment) => {
    setSelectedPayment(payment);
    setShowInvoice(true);
  };

  const closeInvoice = () => {
    setShowInvoice(false);
    setSelectedPayment(null);
  };

  // Helper function to calculate subtotal if not provided
  const calculateSubtotal = (payment) => {
    if (payment.subtotal !== undefined) {
      return payment.subtotal;
    }
    // Calculate 90% of amount if subtotal not provided
    return payment.amount * 0.9;
  };

  // Helper function to calculate tax if not provided
  const calculateTax = (payment) => {
    if (payment.tax !== undefined) {
      return payment.tax;
    }
    // Calculate 10% of subtotal if tax not provided
    return calculateSubtotal(payment) * 0.1;
  };

  const handleDownloadInvoice = () => {
    alert("Invoice downloaded successfully!");
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleShareInvoice = () => {
    alert("Invoice sharing options would appear here!");
  };

  const handleCopyInvoice = () => {
    if (selectedPayment) {
      navigator.clipboard.writeText(
        `INV-${selectedPayment.id.toString().padStart(4, "0")}`,
      );
      alert("Invoice number copied to clipboard!");
    }
  };

  return (
    <div className="admin-payments-container">
      <div className="admin-payments-header">
        <h2>Payments & Invoices</h2>
        <p className="admin-payments-desc">
          View and manage all payments and generate professional invoices for
          bookings and inventory sales.
        </p>
      </div>
      <div className="admin-payments-table-wrapper">
        {payments.length === 0 ? (
          <div className="admin-payments-empty">No payments yet.</div>
        ) : (
          <table className="admin-payments-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.user}</td>
                  <td>${payment.amount?.toFixed(2) || "0.00"}</td>
                  <td>{payment.date}</td>
                  <td>
                    <span
                      className={`payment-type-badge ${payment.type?.toLowerCase() || "unknown"}`}
                    >
                      {payment.type || "Unknown"}
                    </span>
                  </td>
                  <td>
                    <span className="payment-status-badge paid">
                      {payment.status || "Pending"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="admin-payments-invoice-btn"
                      onClick={() => handleInvoice(payment)}
                    >
                      <FaFileInvoiceDollar style={{ marginRight: 6 }} />
                      View Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Professional Invoice Modal */}
      {showInvoice && selectedPayment && (
        <div className="invoice-modal-overlay" onClick={closeInvoice}>
          <div className="invoice-modal" onClick={(e) => e.stopPropagation()}>
            {/* Invoice Header */}
            <div className="invoice-header">
              <div className="invoice-brand">
                <div className="invoice-logo">
                  <FaFileInvoiceDollar size={28} />
                </div>
                <div className="invoice-brand-info">
                  <h2>Saloon Devfero</h2>
                  <p>Professional Beauty & Salon Services</p>
                </div>
              </div>
              <div className="invoice-title-section">
                <h1>INVOICE</h1>
                <div className="invoice-status approved">
                  <MdPayment /> {selectedPayment.status || "Pending"}
                </div>
              </div>
            </div>

            {/* Invoice Info Row */}
            <div className="invoice-info-grid">
              <div className="invoice-info-box">
                <h3>Invoice Details</h3>
                <div className="invoice-detail-row">
                  <span>Invoice #</span>
                  <strong>
                    INV-
                    {(selectedPayment.id || "0000").toString().padStart(4, "0")}
                  </strong>
                </div>
                <div className="invoice-detail-row">
                  <span>Issue Date</span>
                  <span>{selectedPayment.date || "N/A"}</span>
                </div>
                <div className="invoice-detail-row">
                  <span>Due Date</span>
                  <span>{selectedPayment.date || "N/A"}</span>
                </div>
              </div>

              <div className="invoice-info-box">
                <h3>Bill To</h3>
                <div className="invoice-client-info">
                  <strong>{selectedPayment.user || "Customer"}</strong>
                  <span>{selectedPayment.email || "No email provided"}</span>
                  <span>123 Beauty Street</span>
                  <span>New York, NY 10001</span>
                </div>
              </div>

              <div className="invoice-info-box">
                <h3>From</h3>
                <div className="invoice-client-info">
                  <strong>Saloon Devfero</strong>
                  <span>info@saloondevfero.com</span>
                  <span>456 Salon Avenue</span>
                  <span>New York, NY 10002</span>
                </div>
              </div>
            </div>

            {/* Invoice Items Table */}
            <div className="invoice-items-section">
              <h3>Invoice Items</h3>
              <table className="invoice-items-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Type</th>
                    <th>Subtotal</th>
                    <th>Tax</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div className="invoice-item-desc">
                        <strong>
                          {selectedPayment.details || "Service/Product"}
                        </strong>
                        <span>
                          Service provided on {selectedPayment.date || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`invoice-item-type ${(selectedPayment.type || "").toLowerCase()}`}
                      >
                        {selectedPayment.type || "Service"}
                      </span>
                    </td>
                    <td>${calculateSubtotal(selectedPayment).toFixed(2)}</td>
                    <td>${calculateTax(selectedPayment).toFixed(2)}</td>
                    <td>${(selectedPayment.amount || 0).toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Invoice Summary */}
            <div className="invoice-summary">
              <div className="invoice-summary-left">
                <div className="payment-method">
                  <h3>Payment Method</h3>
                  <div className="payment-method-info">
                    <div className="payment-method-icon">
                      {selectedPayment.paymentMethod === "Credit Card" && "💳"}
                      {selectedPayment.paymentMethod === "PayPal" && "🔗"}
                      {selectedPayment.paymentMethod === "Bank Transfer" &&
                        "🏦"}
                      {selectedPayment.paymentMethod === "Cash" && "💵"}
                      {!selectedPayment.paymentMethod && "💳"}
                    </div>
                    <div>
                      <strong>
                        {selectedPayment.paymentMethod || "Credit Card"}
                      </strong>
                      <span>
                        Transaction ID: TXN-
                        {(selectedPayment.id || "000000")
                          .toString()
                          .padStart(6, "0")}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="invoice-notes">
                  <h3>Notes</h3>
                  <p>
                    Thank you for choosing Saloon Devfero. We appreciate your
                    business!
                  </p>
                </div>
              </div>

              <div className="invoice-totals">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>${calculateSubtotal(selectedPayment).toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>Tax (9.5%)</span>
                  <span>${calculateTax(selectedPayment).toFixed(2)}</span>
                </div>
                <div className="total-row grand-total">
                  <span>Total Amount</span>
                  <span className="total-amount">
                    ${(selectedPayment.amount || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Invoice Footer */}
            <div className="invoice-footer">
              <div className="invoice-footer-actions">
                <button
                  className="invoice-action-btn download"
                  onClick={handleDownloadInvoice}
                >
                  <FaDownload /> Download
                </button>
                <button
                  className="invoice-action-btn print"
                  onClick={handlePrintInvoice}
                >
                  <FaPrint /> Print
                </button>
                <button
                  className="invoice-action-btn share"
                  onClick={handleShareInvoice}
                >
                  <FaShareAlt /> Share
                </button>
                <button
                  className="invoice-action-btn copy"
                  onClick={handleCopyInvoice}
                >
                  <FaCopy /> Copy #
                </button>
              </div>
              <div className="invoice-footer-info">
                <p>
                  <strong>Terms & Conditions:</strong> Payment due upon receipt.
                  Late payments may incur a 1.5% monthly fee.
                </p>
                <div className="invoice-contact">
                  <span>📞 (555) 123-4567</span>
                  <span>📧 billing@saloondevfero.com</span>
                  <span>🌐 www.saloondevfero.com</span>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button className="invoice-close-btn" onClick={closeInvoice}>
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
