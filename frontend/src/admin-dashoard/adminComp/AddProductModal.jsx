import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const AddProductModal = ({
  isOpen = false,
  onClose = () => {},
  onSave = () => {},
  productToEdit = null,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    brand: "",
    quantity: "",
    unit: "",
    reorderLevel: "",
    pricePerUnit: "",
    supplier: "",
    description: "",
    image: null,
    imagePreview: "",
  });

  const [errors, setErrors] = useState({});

  // Load product data if editing
  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || "",
        category: productToEdit.category || "",
        brand: productToEdit.brand || "",
        quantity: productToEdit.quantity || "",
        unit: productToEdit.unit || "",
        reorderLevel: productToEdit.reorderLevel || "",
        pricePerUnit: productToEdit.pricePerUnit || "",
        supplier: productToEdit.supplier || "",
        description: productToEdit.description || "",
        image: null,
        imagePreview: productToEdit.imageUrl || "",
      });
    } else {
      resetForm();
    }
  }, [productToEdit]);

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      brand: "",
      quantity: "",
      unit: "",
      reorderLevel: "",
      pricePerUnit: "",
      supplier: "",
      description: "",
      image: null,
      imagePreview: "",
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Product name is required";
    if (!formData.category.trim()) newErrors.category = "Category is required";
    if (!formData.brand.trim()) newErrors.brand = "Brand is required";
    if (!formData.quantity && formData.quantity !== 0)
      newErrors.quantity = "Quantity is required";
    if (isNaN(formData.quantity) || formData.quantity < 0)
      newErrors.quantity = "Quantity must be a non-negative number";

    if (!formData.unit.trim()) newErrors.unit = "Unit is required";
    if (!formData.reorderLevel && formData.reorderLevel !== 0)
      newErrors.reorderLevel = "Reorder level is required";
    if (isNaN(formData.reorderLevel) || formData.reorderLevel < 0)
      newErrors.reorderLevel = "Reorder level must be a non-negative number";

    if (!formData.pricePerUnit)
      newErrors.pricePerUnit = "Price per unit is required";
    if (
      isNaN(formData.pricePerUnit) ||
      parseFloat(formData.pricePerUnit) <= 0
    ) {
      newErrors.pricePerUnit = "Price must be a positive number";
    }

    if (!formData.supplier.trim()) newErrors.supplier = "Supplier is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // ✅ Validate file size (50MB limit)
      const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
      if (file.size > MAX_FILE_SIZE) {
        setErrors((prev) => ({
          ...prev,
          image: `Image too large! Maximum size is 50MB. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB`,
        }));
        return;
      }

      // ✅ Clear previous image errors
      setErrors((prev) => ({
        ...prev,
        image: "",
      }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          image: file,
          imagePreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Check for image errors before validation
    if (errors.image) {
      return;
    }

    if (!validateForm()) return;

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("category", formData.category);
    formDataToSend.append("brand", formData.brand);
    formDataToSend.append("quantity", formData.quantity || 0);
    formDataToSend.append("unit", formData.unit);
    formDataToSend.append("reorderLevel", formData.reorderLevel || 5);
    formDataToSend.append("pricePerUnit", formData.pricePerUnit);
    formDataToSend.append("supplier", formData.supplier);
    formDataToSend.append("description", formData.description);

    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    await onSave(formDataToSend);
    resetForm();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content add-product-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <h2>{productToEdit ? "Edit Product" : "Add New Product"}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="modal-form">
          {/* Image Upload */}
          <div className="form-group image-upload-group">
            <label htmlFor="image">Product Image</label>
            <div className="image-upload-container">
              {formData.imagePreview && (
                <div className="image-preview">
                  <img src={formData.imagePreview} alt="Preview" />
                </div>
              )}
              <input
                type="file"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
                className="file-input"
              />
              <label htmlFor="image" className="file-input-label">
                {formData.imagePreview ? "Change Image" : "Choose Image"}
              </label>
            </div>
            {errors.image && <span className="error-text">{errors.image}</span>}
          </div>

          {/* Product Name */}
          <div className="form-group">
            <label htmlFor="name">Product Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter product name"
              className={errors.name ? "error" : ""}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          {/* Category and Brand Row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <input
                type="text"
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                placeholder="e.g., Hair Care"
                className={errors.category ? "error" : ""}
              />
              {errors.category && (
                <span className="error-text">{errors.category}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="brand">Brand *</label>
              <input
                type="text"
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                placeholder="Product brand"
                className={errors.brand ? "error" : ""}
              />
              {errors.brand && (
                <span className="error-text">{errors.brand}</span>
              )}
            </div>
          </div>

          {/* Unit and Quantity Row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="unit">Unit *</label>
              <input
                type="text"
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
                placeholder="e.g., ml, oz, bottle"
                className={errors.unit ? "error" : ""}
              />
              {errors.unit && <span className="error-text">{errors.unit}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="quantity">Quantity in Stock *</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="0"
                min="0"
                className={errors.quantity ? "error" : ""}
              />
              {errors.quantity && (
                <span className="error-text">{errors.quantity}</span>
              )}
            </div>
          </div>

          {/* Price and Reorder Level Row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pricePerUnit">Price Per Unit *</label>
              <input
                type="number"
                id="pricePerUnit"
                name="pricePerUnit"
                value={formData.pricePerUnit}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className={errors.pricePerUnit ? "error" : ""}
              />
              {errors.pricePerUnit && (
                <span className="error-text">{errors.pricePerUnit}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reorderLevel">Reorder Level *</label>
              <input
                type="number"
                id="reorderLevel"
                name="reorderLevel"
                value={formData.reorderLevel}
                onChange={handleInputChange}
                placeholder="5"
                min="0"
                className={errors.reorderLevel ? "error" : ""}
              />
              {errors.reorderLevel && (
                <span className="error-text">{errors.reorderLevel}</span>
              )}
            </div>
          </div>

          {/* Supplier */}
          <div className="form-group">
            <label htmlFor="supplier">Supplier *</label>
            <input
              type="text"
              id="supplier"
              name="supplier"
              value={formData.supplier}
              onChange={handleInputChange}
              placeholder="Supplier name"
              className={errors.supplier ? "error" : ""}
            />
            {errors.supplier && (
              <span className="error-text">{errors.supplier}</span>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description">Description (Optional)</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Product description"
              rows="3"
              className={errors.description ? "error" : ""}
            />
            {errors.description && (
              <span className="error-text">{errors.description}</span>
            )}
          </div>

          {/* Modal Footer */}
          <div className="modal-footer">
            <button
              type="button"
              style={{
                backgroundColor: "#f8fafc",
                color: "#475569",
                border: "1px solid #e2e8f0",
                padding: "12px 24px",
                borderRadius: "8px",
                fontWeight: "600",
              }}
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: `linear-gradient(135deg, ${THEME.PRIMARY}, ${THEME.PRIMARY_DARK})`,
                color: "white",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                fontWeight: "600",
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.7 : 1,
                boxShadow: "0 4px 15px rgba(0, 128, 0, 0.3)",
              }}
              disabled={isLoading}
            >
              {isLoading
                ? "Saving..."
                : productToEdit
                  ? "Update Product"
                  : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductModal;
