import React, { useState } from "react";
import "../adminComp/Productcard.css";
import DeleteConfirmModal from "./DeleteConfirmModal";

const SalonInventoryCard = ({ item, onEdit, onDelete, onCardClick }) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  if (!item) return null;

  const {
    _id,
    name,
    category,
    unit,
    quantity,
    minimumStock,
    description,
    imageUrl,
  } = item;

  // Determine if item is low stock
  const isLowStock = quantity <= minimumStock;

  return (
    <>
      <div className="product-card" onClick={() => onCardClick?.(item)}>
        <div className="product-image">
          {imageUrl ? (
            <img src={imageUrl} alt={name} />
          ) : (
            <div className="image-placeholder">📦</div>
          )}
        </div>

        <div className="product-content">
          <div>
            <h3 className="product-title">{name}</h3>

            <div className="product-meta">
              <span className="meta-item">{category}</span>
              <span className="meta-separator">•</span>
              <span className="meta-item">{unit}</span>
            </div>

            <p className="product-description">
              {description || "No description available"}
            </p>
          </div>

          <div className="product-footer">
            <div className="stock-info">
              <span className={`stock-value ${isLowStock ? "low-stock" : ""}`}>
                {quantity} {unit}
              </span>
              {isLowStock && <span className="low-stock-badge">Low Stock</span>}
            </div>

            <div className="actions">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(item);
                }}
                title="Edit item"
              >
                ✎
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteModal(true);
                }}
                title="Delete item"
              >
                🗑
              </button>
            </div>
          </div>
        </div>
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        productName={name}
        onConfirm={() => {
          setShowDeleteModal(false);
          onDelete?.(_id);
        }}
        onCancel={() => setShowDeleteModal(false)}
      />
    </>
  );
};

export default SalonInventoryCard;

