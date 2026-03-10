import React, { useState } from "react";
import { THEME } from "../../config/theme";

const LeaveRequestModal = ({
  isOpen,
  onClose,
  leaveForm,
  onLeaveFormChange,
  onSubmit,
  isLoading = false,
}) => {
  const [localForm, setLocalForm] = useState({
    leaveDate: "",
    duration: "1",
    leaveType: "Casual",
    reason: "",
  });

  // Sync with props when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setLocalForm({
        leaveDate: leaveForm.leaveDate || "",
        duration: leaveForm.duration || "1",
        leaveType: leaveForm.leaveType || "Casual",
        reason: leaveForm.reason || "",
      });
    }
  }, [isOpen, leaveForm]);

  const handleChange = (field, value) => {
    setLocalForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (onLeaveFormChange) {
      onLeaveFormChange(field, value);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="worker-modal-overlay" onClick={handleBackdropClick}>
      <div className="worker-modal-content">
        {/* Modal Header */}
        <div className="worker-modal-header">
          <h3>Request Leave</h3>
          <button
            className="worker-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div className="worker-modal-body">
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gap: "16px",
              }}
            >
              <div className="worker-form-group">
                <label htmlFor="leave-date">Leave Date *</label>
                <input
                  type="date"
                  id="leave-date"
                  value={localForm.leaveDate}
                  onChange={(e) => handleChange("leaveDate", e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                  }}
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="duration">Duration (Days) *</label>
                <input
                  type="number"
                  id="duration"
                  min="1"
                  max="30"
                  value={localForm.duration}
                  onChange={(e) => handleChange("duration", e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                  }}
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="leave-type">Leave Type *</label>
                <select
                  id="leave-type"
                  value={localForm.leaveType}
                  onChange={(e) => handleChange("leaveType", e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <option value="Casual">Casual</option>
                  <option value="Sick">Sick</option>
                  <option value="Personal">Personal</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>

              <div className="worker-form-group">
                <label htmlFor="reason">Reason</label>
                <textarea
                  id="reason"
                  value={localForm.reason}
                  onChange={(e) => handleChange("reason", e.target.value)}
                  placeholder="Explain the reason for your leave..."
                  rows={4}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "Poppins, sans-serif",
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                    resize: "vertical",
                    minHeight: "100px",
                  }}
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="worker-modal-footer">
              <button
                type="button"
                className="worker-btn worker-btn-secondary"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="worker-btn worker-btn-primary"
                disabled={isLoading}
                style={{ backgroundColor: THEME.PRIMARY }}
              >
                {isLoading ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestModal;
