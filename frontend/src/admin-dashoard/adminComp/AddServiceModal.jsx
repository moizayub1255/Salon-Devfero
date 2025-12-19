import React, { useState } from "react";

const AddServiceModal = ({ staffUsers, onCreate, onClose }) => {
  const [formData, setFormData] = useState({
    key: "",
    name: "",
    description: "",
    duration: "",
    price: "",
    staffIds: [],
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

    if (
      !formData.key.trim() ||
      !formData.name.trim() ||
      !formData.duration ||
      !formData.price
    ) {
      alert("All required fields must be filled");
      return;
    }

    setLoading(true);
    try {
      await onCreate({
        ...formData,
        duration: parseInt(formData.duration),
        price: parseFloat(formData.price),
      });
    } catch (error) {
      console.error("Error adding service:", error);
      alert("Failed to add service");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large">
        <div className="modal-header">
          <h2>Add Service</h2>
          <button onClick={onClose} className="modal-close-btn" title="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Service Key *</label>
              <input
                type="text"
                name="key"
                value={formData.key}
                onChange={handleInputChange}
                placeholder="e.g., haircut"
                className="form-input"
                required
              />
            </div>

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
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddServiceModal;
