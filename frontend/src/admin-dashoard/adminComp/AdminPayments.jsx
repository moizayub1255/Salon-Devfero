import React from "react";
import "./AdminPayments.css";
import { useEffect, useState } from "react";
import { THEME } from "../../config/theme";
import { FaFileInvoiceDollar, FaDownload, FaShareAlt } from "react-icons/fa";
import { MdPayment } from "react-icons/md";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Generate 25 dummy payment records
const generateDummyPayments = () => {
  const paymentTypes = ["Booking", "Inventory"];
  const paymentMethods = ["Credit Card", "PayPal", "Bank Transfer", "Cash"];
  const services = [
    "Haircut & Styling",
    "Bridal Makeup Package",
    "Shampoo Purchase",
    "Conditioner Purchase",
    "Hair Coloring",
    "Facial Treatment",
    "Massage Service",
    "Manicure & Pedicure",
    "Extensions Installation",
    "Threading Service",
  ];
  const names = [
    "John Doe",
    "Jane Smith",
    "Alex Johnson",
    "Emily Brown",
    "Michael Chen",
    "Sarah Williams",
    "David Martinez",
    "Lisa Anderson",
    "Robert Taylor",
    "Jennifer Lee",
  ];

  const payments = [];
  for (let i = 1; i <= 25; i++) {
    const amount = Math.random() * 250 + 50;
    const subtotal = amount / 1.095;
    const tax = amount - subtotal;
    payments.push({
      user:
        names[i % names.length] +
        (i > names.length ? ` ${Math.floor(i / names.length)}` : ""),
      amount: parseFloat(amount.toFixed(2)),
      date: new Date(2026, 0, Math.max(1, 28 - Math.floor(i / 2)))
        .toISOString()
        .split("T")[0],
      type: paymentTypes[i % 2],
      id: i,
      details: services[i % services.length],
      email: `user${i}@example.com`,
      status: "Paid",
      paymentMethod: paymentMethods[i % 4],
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
    });
  }
  return payments.sort((a, b) => new Date(b.date) - new Date(a.date));
};

const dummyPayments = generateDummyPayments();

const AdminPayments = () => {
  // Set CSS variables for theme colors on mount
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--admin-bg", THEME.ADMIN_TAB_BG);
    root.style.setProperty("--admin-primary", THEME.PRIMARY);
    root.style.setProperty("--admin-primary-dark", THEME.PRIMARY_DARK);
    root.style.setProperty("--admin-primary-light", THEME.PRIMARY_LIGHT);
    root.style.setProperty("--admin-secondary", THEME.SECONDARY);
    root.style.setProperty("--admin-secondary-light", THEME.SECONDARY_LIGHT);
    root.style.setProperty("--admin-btn", THEME.ADMIN_BUTTON_COLOR);
    root.style.setProperty("--admin-bg-light", THEME.BG_LIGHT);
    root.style.setProperty("--admin-bg-primary", THEME.BG_PRIMARY);
  }, []);

  const [payments] = React.useState(dummyPayments);
  const [showInvoice, setShowInvoice] = React.useState(false);
  const [selectedPayment, setSelectedPayment] = React.useState(null);
  const [currentPage, setCurrentPage] = React.useState(0);
  const PAGE_SIZE = 10;

  // Calculate pagination
  const totalPages = Math.ceil(payments.length / PAGE_SIZE);
  const pageItems = payments.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE,
  );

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

  const handleDownloadInvoice = async () => {
    if (!selectedPayment) return;

    try {
      // Get the invoice modal element
      const invoiceElement = document.querySelector(".invoice-modal");
      if (!invoiceElement) return;

      // Hide close button during capture
      const closeBtn = invoiceElement.querySelector(".invoice-close-btn");
      const closeDisplay = closeBtn ? closeBtn.style.display : null;
      if (closeBtn) closeBtn.style.display = "none";

      // Store original styles
      const originalMaxHeight = invoiceElement.style.maxHeight;
      const originalOverflow = invoiceElement.style.overflow;
      const originalHeight = invoiceElement.style.height;

      // Temporarily remove height restrictions to capture full content
      invoiceElement.style.maxHeight = "none";
      invoiceElement.style.overflow = "visible";
      invoiceElement.style.height = "auto";

      // Get the complete scrollable height
      const fullHeight = invoiceElement.scrollHeight;
      const fullWidth = invoiceElement.offsetWidth;

      // Convert the invoice HTML to canvas with full height
      const canvas = await html2canvas(invoiceElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        allowTaint: true,
        imageTimeout: 0,
        width: fullWidth,
        height: fullHeight,
      });

      // Restore original styles
      invoiceElement.style.maxHeight = originalMaxHeight;
      invoiceElement.style.overflow = originalOverflow;
      invoiceElement.style.height = originalHeight;

      // Restore close button
      if (closeBtn) closeBtn.style.display = closeDisplay || "flex";

      // Create PDF from canvas with exact dimensions
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(
        imgData,
        "PNG",
        0,
        0,
        imgWidth,
        Math.min(imgHeight, pageHeight),
      );
      heightLeft -= pageHeight;

      // Add additional pages for multi-page invoices
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Download the PDF
      const invoiceNumber = `INV-${(selectedPayment.id || "0000")
        .toString()
        .padStart(4, "0")}`;
      pdf.save(`${invoiceNumber}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to download invoice. Please try again.");
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleShareInvoice = () => {
    if (!selectedPayment) return;

    // Create a formatted invoice message for WhatsApp
    const invoiceNumber = `INV-${selectedPayment.id
      .toString()
      .padStart(4, "0")}`;
    const message = `
*Invoice Details*

Invoice #: ${invoiceNumber}
Name: ${selectedPayment.user}
Service: ${selectedPayment.details}

Amount: $${selectedPayment.amount?.toFixed(2) || "0.00"}
Subtotal: $${selectedPayment.subtotal?.toFixed(2) || "0.00"}
Tax: $${selectedPayment.tax?.toFixed(2) || "0.00"}

Date: ${selectedPayment.date}
Status: ${selectedPayment.status}
Payment Method: ${selectedPayment.paymentMethod}

Thank you for choosing Saloon Devfero!

🙏 Please check your email for the complete invoice.
    `.trim();

    // Encode the message for URL
    const encodedMessage = encodeURIComponent(message);

    // WhatsApp Web URL
    const whatsappUrl = `https://web.whatsapp.com/send?text=${encodedMessage}`;

    // For mobile, use the standard WhatsApp URL
    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      );
    const finalUrl = isMobile
      ? `whatsapp://send?text=${encodedMessage}`
      : whatsappUrl;

    // Open WhatsApp
    window.open(finalUrl, "_blank");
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
              {pageItems.map((payment) => (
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

      {/* Pagination Controls */}
      {payments.length > PAGE_SIZE && (
        <div className="admin-payments-pagination">
          <div className="pagination-controls">
            <button
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              disabled={currentPage <= 0}
              className="pagination-btn"
            >
              Previous
            </button>
            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages - 1, p + 1))
              }
              disabled={currentPage >= totalPages - 1}
              className="pagination-btn"
            >
              Next
            </button>
          </div>
          <div className="pagination-info">
            Page {currentPage + 1} of {totalPages} | Showing{" "}
            {currentPage * PAGE_SIZE + 1} -{" "}
            {Math.min((currentPage + 1) * PAGE_SIZE, payments.length)} of{" "}
            {payments.length} payments
          </div>
        </div>
      )}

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
                  className="invoice-action-btn share"
                  onClick={handleShareInvoice}
                >
                  <FaShareAlt /> Share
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
