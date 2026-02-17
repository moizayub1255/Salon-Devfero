import React, { useState } from "react";

export default function DeleteCollectionConfirmModal({
  open = true,
  onClose = () => {},
  onConfirm = () => {},
  collectionName = "",
}) {
  const [confirmText, setConfirmText] = useState("");

  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Delete Collection</h2>
          <button
            className="modal-close-btn"
            onClick={() => onClose()}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="modal-form">
          <p style={{ color: "#ef4444", fontWeight: 700 }}>
            Delete "{collectionName}" and all its services?
          </p>
          <p
            style={{ color: "var(--ink-2)", fontSize: 14, margin: "8px 0 0 0" }}
          >
            This action cannot be undone.
          </p>

          <div style={{ marginTop: 16 }}>
            <p
              style={{
                margin: "0 0 8px 0",
                color: "var(--ink-2)",
                fontSize: 14,
              }}
            >
              Type <strong>DELETE</strong> to confirm:
            </p>

            <input
              placeholder="Type DELETE to confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="form-input"
              style={{ marginTop: 8 }}
            />
          </div>

          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => onClose()}>
              Cancel
            </button>

            <button
              className="btn-danger"
              onClick={async () => {
                await onConfirm();
                onClose();
              }}
              disabled={confirmText !== "DELETE"}
            >
              Delete Collection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
