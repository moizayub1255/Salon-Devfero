import React, { useState, useEffect } from "react";
import { THEME } from "../../config/theme";

const AddSalonInventoryModal = ({
  isOpen = false,
  onClose = () => {},
  onSave = () => {},
  itemToEdit = null,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    brand: "",
    quantity: "",
    unit: "",
    minimumStock: "",
    consumptionType: "UNIT",
    description: "",
    image: null,
    imagePreview: "",
  });

  const [errors, setErrors] = useState({});

  // Load item data if editing
  useEffect(() => {
    if (itemToEdit) {
      setFormData({
        name: itemToEdit.name || "",
        category: itemToEdit.category || "",
        brand: itemToEdit.brand || "",
        quantity: itemToEdit.quantity || "",
        unit: itemToEdit.unit || "",
        minimumStock: itemToEdit.minimumStock || "",
        consumptionType: itemToEdit.consumptionType || "UNIT",
        description: itemToEdit.description || "",
        image: null,
        imagePreview: itemToEdit.imageUrl || "",
      });
    } else {
      resetForm();
    }
  }, [itemToEdit]);

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      brand: "",
      quantity: "",
      unit: "",
      minimumStock: "",
      consumptionType: "UNIT",
      description: "",
      image: null,
      imagePreview: "",
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Item name is required";
    if (!formData.category.trim()) newErrors.category = "Category is required";
    if (!formData.unit.trim()) newErrors.unit = "Unit is required";
    if (!formData.minimumStock && formData.minimumStock !== 0)
      newErrors.minimumStock = "Minimum stock level is required";
    if (isNaN(formData.minimumStock) || formData.minimumStock < 0)
      newErrors.minimumStock = "Minimum stock must be a non-negative number";
    if (!formData.consumptionType)
      newErrors.consumptionType = "Consumption type is required";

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
    formDataToSend.append("brand", formData.brand || null);
    formDataToSend.append("quantity", parseInt(formData.quantity) || 0);
    formDataToSend.append("unit", formData.unit);
    formDataToSend.append("minimumStock", parseInt(formData.minimumStock) || 0);
    formDataToSend.append("consumptionType", formData.consumptionType);
    formDataToSend.append("description", formData.description || null);

    // Append image if provided (optional)
    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    await onSave(formDataToSend);
    resetForm();
  };

  if (!isOpen) return null;

  // Unit options for salon items
  const unitOptions = ["ml", "grams", "kg", "liters", "pcs", "bottle", "box"];
  const categoryOptions = [
    "Hair Care",
    "Skin Care",
    "Cleaning Supplies",
    "Protective Equipment",
    "Tools & Equipment",
    "Other",
  ];
  const consumptionTypeOptions = [
    { value: "UNIT", label: "By Unit (pcs)" },
    { value: "PARTIAL", label: "Partial Usage (ml/grams)" },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content add-product-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <h2>{itemToEdit ? "Edit Salon Item" : "Add New Salon Item"}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="modal-form">
          {/* Image Upload */}
          <div className="form-group image-upload-group">
            <label htmlFor="image">Item Image (Optional)</label>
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

          {/* Item Name */}
          <div className="form-group">
            <label htmlFor="name">Item Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Professional Shampoo"
              className={errors.name ? "error" : ""}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          {/* Category and Brand Row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className={errors.category ? "error" : ""}
              >
                <option value="">Select Category</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="error-text">{errors.category}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="brand">Brand (Optional)</label>
              <input
                type="text"
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                placeholder="Brand name"
              />
            </div>
          </div>

          {/* Unit and Consumption Type Row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="unit">Unit *</label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
                className={errors.unit ? "error" : ""}
              >
                <option value="">Select Unit</option>
                {unitOptions.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              {errors.unit && <span className="error-text">{errors.unit}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="consumptionType">Consumption Type *</label>
              <select
                id="consumptionType"
                name="consumptionType"
                value={formData.consumptionType}
                onChange={handleInputChange}
                className={errors.consumptionType ? "error" : ""}
              >
                {consumptionTypeOptions.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              {errors.consumptionType && (
                <span className="error-text">{errors.consumptionType}</span>
              )}
            </div>
          </div>

          {/* Quantity and Minimum Stock Row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="quantity">Current Stock Quantity</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="0"
                min="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="minimumStock">Minimum Stock Level *</label>
              <input
                type="number"
                id="minimumStock"
                name="minimumStock"
                value={formData.minimumStock}
                onChange={handleInputChange}
                placeholder="Alert when stock falls below"
                min="0"
                className={errors.minimumStock ? "error" : ""}
              />
              {errors.minimumStock && (
                <span className="error-text">{errors.minimumStock}</span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description">Description (Optional)</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Item description and notes"
              rows="3"
            />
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
                : itemToEdit
                  ? "Update Item"
                  : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSalonInventoryModal;
