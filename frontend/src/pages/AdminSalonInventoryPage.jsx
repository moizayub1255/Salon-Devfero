import React, { useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import SalonInventoryGrid from "../admin-dashoard/adminComp/SalonInventoryGrid";
import AddSalonInventoryModal from "../admin-dashoard/adminComp/AddSalonInventoryModal";
import "../admin-dashoard/adminComp/SalonInventory.css";
import { clearLocalUser } from "../utils/auth";

const SALON_INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

const AdminSalonInventoryPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const toast = useToast();

  // Load admin user from localStorage
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) {
        setAdminUser(user);
      }
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
    }
  }, []);

  // Fetch salon inventory items from backend
  const loadItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(
        `${SALON_INVENTORY_API_BASE}/salon-inventory/items`,
      );

      if (!res.ok) {
        throw new Error("Failed to load salon inventory items");
      }

      const data = await res.json();

      if (data.success && data.data) {
        setItems(data.data);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error("Error loading salon inventory items:", err);
      setError(err.message);
      toast.push("Failed to load salon inventory items", "error");
    } finally {
      setLoading(false);
    }
  };

  // Load items on mount
  useEffect(() => {
    loadItems();
  }, []);

  // Handle Add New Item
  const handleAddNewItem = () => {
    setSelectedItem(null);
    setShowAddModal(true);
  };

  // Handle Edit Item
  const handleEditItem = (item) => {
    setSelectedItem(item);
    setShowAddModal(true);
  };

  // Handle Delete Item
  const handleDeleteItem = async (itemId) => {
    try {
      const res = await fetch(
        `${SALON_INVENTORY_API_BASE}/salon-inventory/items/${itemId}`,
        {
          method: "DELETE",
        },
      );

      if (!res.ok) {
        throw new Error("Failed to delete item");
      }

      setItems(items.filter((item) => item._id !== itemId));
      toast.push("Item deleted successfully", "success");
    } catch (err) {
      console.error("Error deleting item:", err);
      toast.push(`Failed to delete item: ${err.message}`, "error");
    }
  };

  // Handle Save Item (Add or Edit)
  const handleSaveItem = async (formData) => {
    try {
      setSaving(true);
      const isEditing = selectedItem;
      const method = isEditing ? "PATCH" : "POST";
      const url = isEditing
        ? `${SALON_INVENTORY_API_BASE}/salon-inventory/items/${selectedItem._id}`
        : `${SALON_INVENTORY_API_BASE}/salon-inventory/items`;

      const res = await fetch(url, {
        method,
        body: formData,
      });

      let data;
      // ✅ Handle different status codes with better error messages
      if (res.status === 413) {
        toast.push(
          "Image too large! Please select a smaller image (max 50MB)",
          "error",
        );
        setSaving(false);
        return;
      }

      try {
        data = await res.json();
      } catch (parseErr) {
        // ✅ If response can't be parsed, use status-based message
        if (res.status === 413) {
          throw new Error(
            "Image too large! Please select a smaller image (max 50MB)",
          );
        }
        throw new Error(`Server error: ${res.statusText}`);
      }

      if (!res.ok) {
        const errorMsg =
          data.errors?.join(", ") ||
          data.message ||
          "Failed to save salon inventory item";
        throw new Error(errorMsg);
      }

      if (data.success) {
        toast.push(
          isEditing ? "Item updated successfully" : "Item added successfully",
          "success",
        );
        setShowAddModal(false);
        setSelectedItem(null);
        loadItems();
      }
    } catch (err) {
      console.error("Error saving item:", err);
      // ✅ Better error messages for specific scenarios
      let errorMessage = err.message;
      if (err instanceof TypeError && err.message.includes("fetch")) {
        errorMessage =
          "Network error! Please check your connection and try again";
      }
      toast.push(`Error: ${errorMessage}`, "error");
    } finally {
      setSaving(false);
    }
  };

  // Handle Card Click
  const handleCardClick = (item) => {
    // Optional: Show item details or auto-edit
  };

  const handleLogout = () => {
    clearLocalUser();
    window.location.href = "/signin";
  };

  return (
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        adminUser={adminUser}
        onEditProfile={() => setShowEditProfile(true)}
      />

      {/* Top Navigation Bar */}
      <TopNav
        title="Salon Inventory"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        adminUser={adminUser}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="pt-4 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto">
            <div className="salon-inventory-page-container">
              {/* Page Header */}
              <div className="inventory-header">
                <div className="inventory-header-left">
                  <h1 className="inventory-title">
                    Salon Inventory ({items.length})
                  </h1>
                  <p className="inventory-title-sub">
                    Manage internal salon supplies and inventory
                  </p>
                </div>
                <div
                  className="inventory-header-right"
                  style={{ display: "flex", alignItems: "center", gap: 12 }}
                >
                  <input
                    type="text"
                    placeholder="Search inventory..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      minWidth: 180,
                      maxWidth: 260,
                      marginRight: 8,
                      padding: 6,
                      borderRadius: 6,
                      border: "1px solid #ccc",
                    }}
                  />
                  {/* View Toggle */}
                  <div className="view-toggle">
                    <button
                      className={`toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                      onClick={() => setViewMode("grid")}
                      title="Grid view"
                    >
                      ⊞
                    </button>
                    <button
                      className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
                      onClick={() => setViewMode("list")}
                      title="List view"
                    >
                      ≡
                    </button>
                  </div>
                  {/* Add New Item Button */}
                  <button
                    className="add-product-btn"
                    onClick={handleAddNewItem}
                  >
                    <span>+</span> Add Item
                  </button>
                </div>
              </div>

              {/* Error State */}
              {error && (
                <div className="inventory-error">
                  <h3>Error Loading Inventory</h3>
                  <p>{error}</p>
                </div>
              )}

              {/* Items Grid/List */}
              <SalonInventoryGrid
                items={
                  search
                    ? items.filter(
                        (item) =>
                          item.name
                            ?.toLowerCase()
                            .includes(search.toLowerCase()) ||
                          item.category
                            ?.toLowerCase()
                            .includes(search.toLowerCase()) ||
                          item.unit
                            ?.toLowerCase()
                            .includes(search.toLowerCase()),
                      )
                    : items
                }
                isLoading={loading}
                viewMode={viewMode}
                onAddNew={handleAddNewItem}
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
                onCardClick={handleCardClick}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Add/Edit Item Modal */}
      <AddSalonInventoryModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedItem(null);
        }}
        onSave={handleSaveItem}
        itemToEdit={selectedItem}
        isLoading={saving}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={adminUser}
      />
    </div>
  );
};

export default AdminSalonInventoryPage;
