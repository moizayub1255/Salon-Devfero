import React from "react";
import SalonInventoryCard from "./SalonInventoryCard";

const SalonInventoryGrid = ({
  items = [],
  isLoading = false,
  onAddNew,
  onEdit,
  onDelete,
  onCardClick,
  viewMode = "grid",
}) => {
  // Render skeleton loaders during loading
  if (isLoading) {
    return (
      <div className="inventory-loading">
        {[...Array(6)].map((_, idx) => (
          <div key={`skeleton-${idx}`} className="product-card-skeleton">
            <div className="skeleton-image"></div>
            <div className="skeleton-content">
              <div
                className="skeleton-line"
                style={{ height: "18px", marginBottom: "8px" }}
              ></div>
              <div
                className="skeleton-line"
                style={{ height: "12px", marginBottom: "8px" }}
              ></div>
              <div
                className="skeleton-line"
                style={{ height: "12px", width: "80%" }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Render empty state
  if (!items || items.length === 0) {
    return (
      <div className="inventory-empty-state">
        <div className="empty-icon">📦</div>
        <h3 className="empty-title">No Items Yet</h3>
        <p className="empty-text">
          Start by adding your first salon inventory item
        </p>
        <button className="add-product-btn" onClick={onAddNew}>
          <span>+</span> Add New Item
        </button>
      </div>
    );
  }

  // Render grid view
  if (viewMode === "grid") {
    return (
      <div className="products-grid">
        {items.map((item) => (
          <SalonInventoryCard
            key={item._id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
            onCardClick={onCardClick}
          />
        ))}
        {/* Add New Item Card */}
        <div className="add-product-card" onClick={onAddNew}>
          <div className="add-product-card-content">
            <span className="add-product-icon">+</span>
            <span className="add-product-text">Add New Item</span>
          </div>
        </div>
      </div>
    );
  }

  // Render list view
  return (
    <div className="products-list">
      {items.map((item) => (
        <div key={item._id} className="product-list-item">
          <div className="list-item-image">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} />
            ) : (
              <div className="product-image-placeholder">📦</div>
            )}
          </div>
          <div className="list-item-info">
            <h4 className="list-item-name">{item.name}</h4>
            <p className="list-item-description">
              {item.category} • {item.unit}
            </p>
          </div>
          <div className="list-item-meta">
            <div className="list-item-stock">
              <span className="stock-label">Stock:</span>
              <span className="stock-value">{item.quantity}</span>
            </div>
            <div className="list-item-actions">
              <button
                className="action-btn edit-btn"
                onClick={() => onEdit?.(item)}
                title="Edit"
              >
                ✎
              </button>
              <button
                className="action-btn delete-btn"
                onClick={() => onDelete?.(item._id)}
                title="Delete"
              >
                🗑
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SalonInventoryGrid;

