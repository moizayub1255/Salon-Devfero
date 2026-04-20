import React, { useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import ProductGrid from "../admin-dashoard/adminComp/ProductGrid";
import AddProductModal from "../admin-dashoard/adminComp/AddProductModal";
import "../admin-dashoard/adminComp/Inventory.css";
import { clearLocalUser } from "../utils/auth";

const INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

const AdminInventoryPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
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

  // Fetch products from backend
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${INVENTORY_API_BASE}/inventory`);

      if (!res.ok) {
        throw new Error("Failed to load products");
      }

      const data = await res.json();

      if (data.success && data.data) {
        setProducts(data.data);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Error loading products:", err);
      setError(err.message);
      toast.push("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, []);

  // Handle Add New Product
  const handleAddNewProduct = () => {
    setSelectedProduct(null);
    setShowAddModal(true);
  };

  // Handle Edit Product
  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setShowAddModal(true);
  };

  // Handle Delete Product
  const handleDeleteProduct = async (productId) => {
    try {
      const res = await fetch(`${INVENTORY_API_BASE}/inventory/${productId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete product");
      }

      setProducts(products.filter((p) => p._id !== productId));
      toast.push("Product deleted successfully", "success");
    } catch (err) {
      console.error("Error deleting product:", err);
      toast.push(`Failed to delete product: ${err.message}`, "error");
    }
  };

  // Handle Save Product (Add or Edit)
  const handleSaveProduct = async (formData) => {
    try {
      setSaving(true);
      const isEditing = selectedProduct;
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing
        ? `${INVENTORY_API_BASE}/inventory/${selectedProduct._id}`
        : `${INVENTORY_API_BASE}/inventory`;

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
          data.errors?.join(", ") || data.message || "Failed to save product";
        throw new Error(errorMsg);
      }

      if (data.success) {
        toast.push(
          isEditing
            ? "Product updated successfully"
            : "Product added successfully",
          "success",
        );
        setShowAddModal(false);
        setSelectedProduct(null);
        loadProducts();
      }
    } catch (err) {
      console.error("Error saving product:", err);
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
  const handleCardClick = (product) => {
    // Optional: Show product details or auto-edit
    // For now, just show a toast
    // You can enhance this to show a details modal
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
        title="Inventory"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        adminUser={adminUser}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 overflow-x-hidden">
        <main className="pt-4 p-2 md:p-4 md:ml-64">
          <div className="max-w-7xl mx-auto">
            <div className="inventory-page-container">
              {/* Page Header */}
              <div className="inventory-header">
                <div className="inventory-header-left">
                  <h1 className="inventory-title">
                    Product List ({products.length})
                  </h1>
                  <p className="inventory-title-sub">
                    Manage your salon products and inventory
                  </p>
                </div>
                <div
                  className="inventory-header-right"
                  style={{ display: "flex", alignItems: "center", gap: 12 }}
                >
                  <input
                    type="text"
                    placeholder="Search products..."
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
                  {/* Add New Product Button */}
                  <button
                    className="add-product-btn"
                    onClick={handleAddNewProduct}
                  >
                    <span>+</span> Add New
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

              {/* Products Grid/List */}
              <ProductGrid
                products={
                  search
                    ? products.filter(
                        (product) =>
                          product.name
                            ?.toLowerCase()
                            .includes(search.toLowerCase()) ||
                          product.brand
                            ?.toLowerCase()
                            .includes(search.toLowerCase()) ||
                          product.category
                            ?.toLowerCase()
                            .includes(search.toLowerCase()),
                      )
                    : products
                }
                isLoading={loading}
                viewMode={viewMode}
                onAddNew={handleAddNewProduct}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
                onCardClick={handleCardClick}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Add/Edit Product Modal */}
      <AddProductModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedProduct(null);
        }}
        onSave={handleSaveProduct}
        productToEdit={selectedProduct}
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

export default AdminInventoryPage;
