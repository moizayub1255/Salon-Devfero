import React, { useState } from "react";
import ServiceCard from "./ServiceCard";
import AddServiceModal from "./AddServiceModal";
import DeleteCollectionConfirmModal from "./DeleteAllCollectionsModal";

const ServiceCollectionContainer = ({
  collection,
  staffUsers,
  isEditing,
  editingName,
  onEditName,
  onEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onCreateService,
  onUpdateService,
  onDeleteService,
  loadCollections,
}) => {
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleAddService = async (serviceData) => {
    if (serviceData instanceof FormData) {
      // form data already contains fields; append collectionId for backend
      serviceData.append("collectionId", collection._id);
      await onCreateService(serviceData);
    } else {
      const payload = {
        ...serviceData,
        collectionId: collection._id,
      };
      await onCreateService(payload);
    }
    setShowAddServiceModal(false);
    loadCollections();
  };

  const handleDeleteService = async (serviceId) => {
    await onDeleteService(serviceId);
    loadCollections();
  };

  const handleUpdateService = async (serviceId, updates) => {
    await onUpdateService(serviceId, updates);
    loadCollections();
  };

  const services = collection.services || [];

  return (
    <div className="service-collection-container">
      {/* Collection Header */}
      <div className="collection-header">
        <div className="collection-title-section">
          {isEditing ? (
            <div className="collection-edit-section">
              <input
                type="text"
                value={editingName}
                onChange={(e) => onEditName(e.target.value)}
                className="collection-name-input"
                placeholder="Collection name"
              />
              <button
                onClick={onSaveEdit}
                className="collection-save-btn"
                title="Save"
              >
                ✓
              </button>
              <button
                onClick={onCancelEdit}
                className="collection-cancel-btn"
                title="Cancel"
              >
                ✕
              </button>
            </div>
          ) : (
            <h3 className="collection-name">{collection.name}</h3>
          )}
        </div>

        {!isEditing && (
          <div className="collection-actions">
            {/* <button
              onClick={onEdit}
              className="collection-action-btn edit-btn"
              title="Edit collection name"
            >
              Edit
            </button>
            <button
              onClick={onDelete}
              className="collection-action-btn delete-btn"
              title="Delete collection"
            >
              Delete
            </button> */}
            <button
              onClick={() => setShowAddServiceModal(true)}
              className="collection-action-btn add-service-btn"
              title="Add service to this collection"
            >
              + Add Service
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="collection-action-btn delete-btn"
              title="Delete this collection"
            >
              Delete Collection
            </button>
          </div>
        )}
      </div>
      {/* Add Service Modal is triggered from header button */}
      {/* Add Service Modal */}
      {showAddServiceModal && (
        <AddServiceModal
          staffUsers={staffUsers}
          onCreate={handleAddService}
          onClose={() => setShowAddServiceModal(false)}
        />
      )}
      {/* Services Grid */}
      <div className="services-grid">
        {services.length === 0 ? (
          <div className="empty-collection">
            <p>No services in this collection yet.</p>
            <p className="text-sm text-slate-400">
              Click "Add Service" to add one
            </p>
          </div>
        ) : (
          services.map((service) => (
            <ServiceCard
              key={service._id}
              service={service}
              staffUsers={staffUsers}
              onUpdate={handleUpdateService}
              onDelete={handleDeleteService}
            />
          ))
        )}
      </div>
      {showDeleteConfirm && (
        <DeleteCollectionConfirmModal
          open={showDeleteConfirm}
          collectionName={collection.name}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={async () => {
            await onDelete();
            setShowDeleteConfirm(false);
            loadCollections();
          }}
        />
      )}{" "}
    </div>
  );
};

export default ServiceCollectionContainer;
