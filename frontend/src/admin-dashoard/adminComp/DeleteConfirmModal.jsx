import React from "react";

const DeleteConfirmModal = ({
  isOpen = false,
  productName = "",
  onConfirm = () => {},
  onCancel = () => {},
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal-content delete-confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <h2>Delete Product</h2>
          <button className="modal-close" onClick={onCancel}>
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-delete-body">
          <div className="delete-icon">🗑</div>
          <h3 className="delete-title">Delete this product?</h3>
          <p className="delete-message">
            Are you sure you want to permanently delete{" "}
            <strong>"{productName}"</strong>?
          </p>
          <p className="delete-warning">This action cannot be undone.</p>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Delete Product"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;

