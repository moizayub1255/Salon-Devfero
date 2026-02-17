import React from "react";
import ProductCard from "./ProductCard";

const ProductGrid = ({
  products = [],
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
  if (!products || products.length === 0) {
    return (
      <div className="inventory-empty-state">
        <div className="empty-icon">📦</div>
        <h3 className="empty-title">No Products Yet</h3>
        <p className="empty-text">
          Start by adding your first product to the inventory
        </p>
        <button className="add-product-btn" onClick={onAddNew}>
          <span>+</span> Add New Product
        </button>
      </div>
    );
  }

  // Render grid view
  if (viewMode === "grid") {
    return (
      <div className="products-grid">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onEdit={onEdit}
            onDelete={onDelete}
            onCardClick={onCardClick}
          />
        ))}
        {/* Add New Product Card */}
        <div className="add-product-card" onClick={onAddNew}>
          <div className="add-product-card-content">
            <span className="add-product-icon">+</span>
            <span className="add-product-text">Add New Product</span>
          </div>
        </div>
      </div>
    );
  }

  // Render list view
  return (
    <div className="products-list">
      {products.map((product) => (
        <div key={product._id} className="product-list-item">
          <div className="list-item-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="product-image-placeholder">📦</div>
            )}
          </div>
          <div className="list-item-info">
            <h4 className="list-item-name">{product.name}</h4>
            <p className="list-item-description">
              {product.brand} • {product.category}
            </p>
          </div>
          <div className="list-item-meta">
            <span className="list-item-price">
              ${product.pricePerUnit?.toFixed(2) || "0.00"}
            </span>
            <span className="list-item-rating">
              📦 {product.quantity} {product.unit}
            </span>
          </div>
          <div className="list-item-actions">
            <button
              className="action-btn"
              onClick={() => onEdit && onEdit(product)}
            >
              Edit
            </button>
            <button
              className="action-btn delete"
              onClick={() => {
                if (confirm(`Delete "${product.name}"?`)) {
                  onDelete && onDelete(product._id);
                }
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
      {/* Add New in List View */}
      <div className="add-product-list-item" onClick={onAddNew}>
        <span className="add-list-icon">+</span>
        <span className="add-list-text">Add New Product</span>
      </div>
    </div>
  );
};

export default ProductGrid;

