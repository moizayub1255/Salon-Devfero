import React, { useEffect, useState, useRef } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const USER_API = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const EditProfileModal = ({ isOpen, onClose, initialUser }) => {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [serverUser, setServerUser] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Load authoritative data from server when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const load = async () => {
      try {
        setLoading(true);
        const stored = localStorage.getItem("user");
        if (!stored) return;
        const u = JSON.parse(stored);
        const res = await fetch(`${USER_API}/auth/profile`, {
          headers: { Authorization: `Bearer ${u.token}` },
        });
        const data = await res.json();
        if (data.success && data.user) {
          const su = data.user;
          setServerUser(su);
          setForm({
            name: su.name || "",
            email: su.email || "",
            phone: su.phone || "",
            password: "",
          });
          // Set initial photo preview if available
          if (su.profileImage) {
            const isAbsolute =
              /^https?:\/\//i.test(su.profileImage) ||
              su.profileImage.startsWith("/");
            const imgUrl = isAbsolute ? su.profileImage : `/${su.profileImage}`;
            setPhotoPreview(imgUrl);
          }
        } else {
          // fallback to initialUser (from localStorage)
          if (initialUser)
            setForm({
              name: initialUser.name || "",
              email: initialUser.email || "",
              phone: initialUser.phone || "",
              password: "",
            });
          if (initialUser?.profileImage) {
            const isAbsolute =
              /^https?:\/\//i.test(initialUser.profileImage) ||
              initialUser.profileImage.startsWith("/");
            const imgUrl = isAbsolute
              ? initialUser.profileImage
              : `/${initialUser.profileImage}`;
            setPhotoPreview(imgUrl);
          }
        }
      } catch (e) {
        console.error(e);
        if (initialUser)
          setForm({
            name: initialUser.name || "",
            email: initialUser.email || "",
            phone: initialUser.phone || "",
            password: "",
          });
        if (initialUser?.profileImage) {
          const isAbsolute =
            /^https?:\/\//i.test(initialUser.profileImage) ||
            initialUser.profileImage.startsWith("/");
          const imgUrl = isAbsolute
            ? initialUser.profileImage
            : `/${initialUser.profileImage}`;
          setPhotoPreview(imgUrl);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isOpen, initialUser]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.push("Please select a valid image file", "error");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.push("Image size must be less than 5MB", "error");
      return;
    }

    setProfilePhoto(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoRemove = () => {
    setProfilePhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const stored = localStorage.getItem("user");
      if (!stored) {
        toast.push("Not signed in", "error");
        return;
      }
      const u = JSON.parse(stored);

      // Build FormData to handle both file upload and other fields
      const formData = new FormData();

      // Add profile image if selected
      if (profilePhoto) {
        setUploadingPhoto(true);
        formData.append("profileImage", profilePhoto);
      }

      // Add other fields only if changed
      if (form.name !== (serverUser?.name || initialUser?.name || ""))
        formData.append("name", form.name);
      if (form.email !== (serverUser?.email || initialUser?.email || ""))
        formData.append("email", form.email);
      if (form.phone !== (serverUser?.phone || initialUser?.phone || ""))
        formData.append("phone", form.phone);
      if (form.password && form.password.trim().length > 0)
        formData.append("password", form.password);

      // Check if there are any changes
      if (!profilePhoto && formData.entries().next().done) {
        toast.push("No changes to update", "info");
        setSaving(false);
        return;
      }

      // Single request handles both file upload and profile update
      const res = await fetch(`${USER_API}/users/${u.id || u._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${u.token}`,
          // Don't set Content-Type header - browser will set it with boundary for multipart/form-data
        },
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.data) {
        // Update localStorage user object with returned fields (keep token)
        const updated = Object.assign({}, u, data.data);
        // Ensure token preserved
        if (!updated.token) updated.token = u.token;
        localStorage.setItem("user", JSON.stringify(updated));
        try {
          window.dispatchEvent(new Event("userChanged"));
        } catch (e) {}
        toast.push("Profile updated", "success");
        setForm((f) => ({ ...f, password: "" }));
        setProfilePhoto(null);
        // Close modal on successful submission
        onClose();
      } else {
        toast.push(data.message || "Failed to update profile", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to update profile", "error");
    } finally {
      setSaving(false);
      setUploadingPhoto(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="worker-modal-overlay" onClick={handleBackdropClick}>
      <div className="worker-modal-content">
        {/* Modal Header */}
        <div className="worker-modal-header">
          <h3>Edit Profile</h3>
          <button
            className="worker-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div className="worker-modal-body">
          {loading ? (
            <div className="worker-modal-loading">Loading...</div>
          ) : (
            <form onSubmit={handleSubmit} className="worker-modal-form">
              {/* Profile Photo Section */}
              <div
                className="worker-form-group"
                style={{
                  borderBottom: "1px solid #e5e5e5",
                  paddingBottom: "16px",
                  marginBottom: "16px",
                }}
              >
                <label
                  style={{
                    display: "block",
                    marginBottom: "12px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#444",
                  }}
                >
                  Profile Photo (optional)
                </label>
                <div
                  style={{
                    display: "flex",
                    gap: "16px",
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ position: "relative" }}>
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Profile preview"
                        style={{
                          width: "80px",
                          height: "80px",
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "2px solid #ddd",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "80px",
                          height: "80px",
                          borderRadius: "50%",
                          background:
                            "linear-gradient(135deg, #e5e5e5 0%, #f5f5f5 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "2px solid #ddd",
                        }}
                      >
                        <svg
                          style={{
                            width: "40px",
                            height: "40px",
                            color: "#999",
                          }}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      style={{ display: "none" }}
                      disabled={saving || uploadingPhoto}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={saving || uploadingPhoto}
                      style={{
                        padding: "8px 16px",
                        background: "#f5f5f5",
                        border: "none",
                        color: "#333",
                        fontSize: "14px",
                        fontWeight: "500",
                        borderRadius: "8px",
                        cursor:
                          saving || uploadingPhoto ? "not-allowed" : "pointer",
                        opacity: saving || uploadingPhoto ? "0.5" : "1",
                      }}
                    >
                      {uploadingPhoto ? "Uploading..." : "Choose Photo"}
                    </button>
                    {photoPreview && (
                      <button
                        type="button"
                        onClick={handlePhotoRemove}
                        disabled={saving || uploadingPhoto}
                        style={{
                          padding: "8px 16px",
                          background: "#ffe5e5",
                          border: "none",
                          color: "#d32f2f",
                          fontSize: "14px",
                          fontWeight: "500",
                          borderRadius: "8px",
                          cursor:
                            saving || uploadingPhoto
                              ? "not-allowed"
                              : "pointer",
                          opacity: saving || uploadingPhoto ? "0.5" : "1",
                        }}
                      >
                        Remove
                      </button>
                    )}
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#999",
                        marginTop: "4px",
                      }}
                    >
                      Max 5MB. JPG, PNG, GIF
                    </p>
                  </div>
                </div>
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-name">Name</label>
                <input
                  type="text"
                  id="edit-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  disabled={saving || uploadingPhoto}
                  required
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-email">Email</label>
                <input
                  type="email"
                  id="edit-email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  disabled={saving || uploadingPhoto}
                  required
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-phone">Phone</label>
                <input
                  type="tel"
                  id="edit-phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  disabled={saving || uploadingPhoto}
                />
              </div>

              <div className="worker-form-group">
                <label htmlFor="edit-password">
                  Password (leave blank to keep)
                </label>
                <input
                  type="password"
                  id="edit-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder="New password (optional)"
                  disabled={saving || uploadingPhoto}
                />
              </div>

              {/* Modal Footer */}
              <div className="worker-modal-footer">
                <button
                  type="button"
                  className="worker-btn worker-btn-secondary"
                  onClick={onClose}
                  disabled={saving || uploadingPhoto}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="worker-btn worker-btn-primary"
                  disabled={saving || uploadingPhoto}
                  style={{ backgroundColor: THEME.PRIMARY }}
                >
                  {saving || uploadingPhoto ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
