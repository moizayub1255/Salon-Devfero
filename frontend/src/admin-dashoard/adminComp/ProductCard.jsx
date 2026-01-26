import React, { useState } from "react";
import "./Productcard.css";
import DeleteConfirmModal from "./DeleteConfirmModal";

const ProductCard = ({ product, onEdit, onDelete, onCardClick }) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  if (!product) return null;

  const {
    _id,
    name,
    pricePerUnit,
    imageUrl,
    description,
    reviewCount = 0,
  } = product;

  const rating = 4.5;

  const renderStars = () => {
    return (
      <>
        {[...Array(5)].map((_, i) => (
          <span key={i} className="star">
            ★
          </span>
        ))}
      </>
    );
  };

  return (
    <>
      <div className="product-card" onClick={() => onCardClick?.(product)}>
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

            <div className="product-rating">
              {renderStars()}
              <span className="review-count">({reviewCount})</span>
            </div>

            <p className="product-description">
              {description || "No description available"}
            </p>
          </div>

          <div className="product-footer">
            <span className="product-price">
              ${pricePerUnit?.toFixed(2) || "0.00"}
            </span>

            <div className="actions">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(product);
                }}
              >
                ✎
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteModal(true);
                }}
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

export default ProductCard;

