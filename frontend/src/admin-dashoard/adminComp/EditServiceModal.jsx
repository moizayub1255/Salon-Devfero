import React, { useState } from "react";

const EditServiceModal = ({ service, staffUsers, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: service.name,
    description: service.description || "",
    duration: service.duration,
    price: service.price,
    staffIds: service.staffIds || [],
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(service.imageUrl || null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleStaffToggle = (staffId) => {
    setFormData((prev) => {
      const staffIds = prev.staffIds.includes(staffId)
        ? prev.staffIds.filter((id) => id !== staffId)
        : [...prev.staffIds, staffId];
      return { ...prev, staffIds };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.duration || !formData.price) {
      alert("All required fields must be filled");
      return;
    }

    setLoading(true);
    try {
      // Create FormData to potentially send file
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("duration", parseInt(formData.duration));
      formDataToSend.append("price", parseFloat(formData.price));
      formDataToSend.append("staffIds", JSON.stringify(formData.staffIds));

      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      await onSave(formDataToSend);
    } catch (error) {
      console.error("Error updating service:", error);
      alert("Failed to update service");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large">
        <div className="modal-header">
          <h2>Edit Service</h2>
          <button onClick={onClose} className="modal-close-btn" title="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Service Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Hair Cut"
                className="form-input"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Service description"
              className="form-textarea"
              rows="2"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Duration (minutes) *</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                placeholder="45"
                min="1"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="25.00"
                min="0"
                step="0.01"
                className="form-input"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Service Image (Optional)</label>
            <div className="image-upload-section">
              <input
                type="file"
                id="service-image-edit"
                accept="image/*"
                onChange={handleImageChange}
                className="image-input"
                disabled={loading}
              />
              <label
                htmlFor="service-image-edit"
                className="image-upload-label"
              >
                Choose Image
              </label>
              {imagePreview && (
                <div className="image-preview-container">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="image-preview"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="remove-image-btn"
                    title="Remove image"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Assign Staff</label>
            <div className="staff-checkboxes">
              {staffUsers.length === 0 ? (
                <p className="text-gray-500 text-sm">No staff available</p>
              ) : (
                staffUsers.map((staff) => (
                  <label key={staff._id} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.staffIds.includes(staff.staffId)}
                      onChange={() => handleStaffToggle(staff.staffId)}
                    />
                    <span>{staff.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="modal-actions">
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
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: "linear-gradient(135deg, #D43365, #B22B53)",
                color: "white",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                fontWeight: "600",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
                boxShadow: "0 4px 15px rgba(212, 51, 101, 0.3)",
              }}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditServiceModal;
