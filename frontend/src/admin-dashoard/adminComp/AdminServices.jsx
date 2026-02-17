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
  const [search, setSearch] = useState("");

  // Filter collections and their services by search
  const filteredCollections = collections
    .map((col) => {
      // Filter services in each collection
      const filteredServices = (col.services || []).filter((service) =>
        service.name?.toLowerCase().includes(search.toLowerCase()),
      );
      // If collection name matches or any service matches, include
      if (
        col.name?.toLowerCase().includes(search.toLowerCase()) ||
        filteredServices.length > 0 ||
        !search
      ) {
        return {
          ...col,
          services:
            filteredServices.length > 0 || !search
              ? filteredServices
              : col.services,
        };
      }
      return null;
    })
    .filter(Boolean);

  return (
    <div className="admin-services-container">
      <div
        className="services-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            maxWidth: 340,
            width: "100%",
            marginRight: 16,
          }}
        >
          <input
            type="text"
            placeholder="Search collections or services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 38px 10px 16px",
              borderRadius: "24px",
              border: "1.5px solid #e0e0e0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              fontSize: "1rem",
              background: "#fff",
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#ff69b4")}
            onBlur={(e) => (e.target.style.borderColor = "#e0e0e0")}
          />
          <span
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#bbb",
              pointerEvents: "none",
            }}
          >
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
        </div>
        <button
          className="add-collection-btn"
          onClick={() => setShowCreate(true)}
        >
          Add Collection
        </button>
      </div>

      <div className="collections-list">
        {filteredCollections && filteredCollections.length > 0 ? (
          filteredCollections.map((col) => (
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
                  editingCollectionName.trim(),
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
                    "Delete this collection? All services will be removed.",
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
          <div className="empty-state">No collections found.</div>
        )}
      </div>

      {showCreate && (
        <CreateCollectionModal
          onClose={() => setShowCreate(false)}
          onCreate={(name) => {
            onCreateCollection(name);
            setShowCreate(false);
            loadCollections();
          }}
        />
      )}
    </div>
  );
}
