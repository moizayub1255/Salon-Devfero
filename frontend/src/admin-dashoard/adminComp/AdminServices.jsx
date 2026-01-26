import React, { useState } from "react";
import ServiceCollectionContainer from "./ServiceCollectionContainer";
import CreateCollectionModal from "./CreateCollectionModal";
import "./AdminServices.css";

export default function AdminServices({
  collections = [],
  staffUsers = [],
  onCreateCollection = () => {},
  onUpdateCollection = () => {},
  onDeleteCollection = () => {},
  onCreateService = () => {},
  onUpdateService = () => {},
  onDeleteService = () => {},
  loadCollections = () => {},
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [editingCollectionId, setEditingCollectionId] = useState(null);
  const [editingCollectionName, setEditingCollectionName] = useState("");

  return (
    <div className="admin-services-container">
      <div className="services-header">
        <div />
        <button
          className="add-collection-btn"
          onClick={() => setShowCreate(true)}
        >
          Add Collection
        </button>
      </div>

      <div className="collections-list">
        {collections && collections.length > 0 ? (
          collections.map((col) => (
            <ServiceCollectionContainer
              key={col._id}
              collection={col}
              staffUsers={staffUsers}
              isEditing={editingCollectionId === col._id}
              editingName={editingCollectionName}
              onEditName={(name) => setEditingCollectionName(name)}
              onEdit={() => {
                setEditingCollectionId(col._id);
                setEditingCollectionName(col.name || "");
              }}
              onSaveEdit={async () => {
                if (!editingCollectionName || !editingCollectionName.trim())
                  return;
                await onUpdateCollection(
                  editingCollectionId,
                  editingCollectionName.trim()
                );
                setEditingCollectionId(null);
                setEditingCollectionName("");
                loadCollections();
              }}
              onCancelEdit={() => {
                setEditingCollectionId(null);
                setEditingCollectionName("");
              }}
              onDelete={async () => {
                if (
                  !confirm(
                    "Delete this collection? All services will be removed."
                  )
                )
                  return;
                await onDeleteCollection(col._id);
                loadCollections();
              }}
              onCreateService={onCreateService}
              onUpdateService={onUpdateService}
              onDeleteService={onDeleteService}
              loadCollections={loadCollections}
            />
          ))
        ) : (
          <div className="empty-state">
            No collections yet. Create one to get started.
          </div>
        )}
      </div>

      {showCreate && (
        <CreateCollectionModal
          onClose={() => setShowCreate(false)}
          onCreate={(name) => {
            // pass the raw name string to the handler (ServicesPage expects a string)
            onCreateCollection(name);
            setShowCreate(false);
            loadCollections();
          }}
        />
      )}
    </div>
  );
}

