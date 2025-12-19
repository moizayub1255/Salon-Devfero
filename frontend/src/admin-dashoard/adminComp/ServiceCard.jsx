import React, { useState } from "react";
import EditServiceModal from "./EditServiceModal";

const ServiceCard = ({ service, staffUsers, onUpdate, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const assignedStaffCount = (service.staffIds || []).length;
  const assignedStaffNames = (service.staffIds || [])
    .map((staffId) => {
      const staff = staffUsers.find((s) => s.staffId === staffId);
      return staff?.name || staffId;
    })
    .join(", ");

  const handleEdit = () => {
    setShowMenu(false);
    setShowEditModal(true);
  };

  const handleDelete = () => {
    if (confirm(`Delete service "${service.name}"? This cannot be undone.`)) {
      setShowMenu(false);
      onDelete(service._id);
    }
  };

  const handleSaveEdit = async (updates) => {
    await onUpdate(service._id, updates);
    setShowEditModal(false);
  };

  return (
    <>
      <div className="service-card">
        <div className="service-card-header">
          <h4 className="service-name">{service.name}</h4>
          <div className="service-menu-container">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="service-menu-btn"
              title="More actions"
            >
              ⋮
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

        {service.description && (
          <p className="service-description">{service.description}</p>
        )}

        {/* 
        <div className="service-details">
          <div className="detail-row">
            <span className="detail-label">Duration:</span>
            <span className="detail-value">{service.duration} min</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Price:</span>
            <span className="detail-value">${service.price}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Staff:</span>
            <span className="detail-value">{assignedStaffCount}</span>
          </div>
        </div>
        */}

        <div className="service-staff-count">
          <p className="staff-count-text">{assignedStaffCount} staff</p>
        </div>

        {/*
        {assignedStaffCount > 0 && (
          <div className="service-staff-info" title={assignedStaffNames}>
            <p className="staff-label">Assigned Staff:</p>
            <p className="staff-names">{assignedStaffNames}</p>
          </div>
        )}
        */}
      </div>

      {showEditModal && (
        <EditServiceModal
          service={service}
          staffUsers={staffUsers}
          onSave={handleSaveEdit}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
};

export default ServiceCard;
