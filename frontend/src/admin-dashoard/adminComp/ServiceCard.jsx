import React, { useState } from "react";
import EditServiceModal from "./EditServiceModal";

const ServiceCard = ({ service, staffUsers, onUpdate, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const assignedStaffCount = (service.staffIds || []).length;

  const handleEdit = () => {
    setShowMenu(false);
    setShowEditModal(true);
  };

  const handleDelete = () => {
    setShowMenu(false);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    setShowDeleteModal(false);
    await onDelete(service._id);
  };

  const handleSaveEdit = async (updates) => {
    await onUpdate(service._id, updates);
    setShowEditModal(false);
  };

  return (
    <>
      <div className="service-card">
        {/* Row 1: Service Name (Left) + Menu (Right) */}
        <div className="service-card-row1">
          <div className="service-card-left">
            <h4 className="service-name">{service.name}</h4>
          </div>
          <div className="service-card-right">
            <div className="service-menu-container">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="service-menu-btn"
                title="More actions"
              >
                ⋯
              </button>
              {showMenu && (
                <div className="service-menu-dropdown">
                  <button onClick={handleEdit} className="menu-item edit-item">
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="menu-item delete-item"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Left Content (Staff + Description) + Right Image */}
        <div className="service-card-row2">
          <div className="service-card-left-content">
            {/* Assigned Staff: show only count (no heading, no background) */}
            <div className="service-staff-info">
              <div className="staff-names">
                {assignedStaffCount > 0 ? `${assignedStaffCount} staff` : "—"}
              </div>
            </div>

            {/* Description (only if available) */}
            {service.description && (
              <div className="service-description-section">
                <div className="description-label">Description</div>
                <p className="service-description">{service.description}</p>
              </div>
            )}
          </div>

          {/* Right: Service Image (if available) */}
          {service.imageUrl && (
            <div className="service-card-image-section">
              <img
                src={service.imageUrl}
                alt={service.name}
                className="service-image"
              />
            </div>
          )}
        </div>
      </div>

      {showEditModal && (
        <EditServiceModal
          service={service}
          staffUsers={staffUsers}
          onSave={handleSaveEdit}
          onClose={() => setShowEditModal(false)}
        />
      )}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Confirm Delete</h3>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete the service "{service.name}"?
                This action cannot be undone.
              </p>
            </div>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ServiceCard;
