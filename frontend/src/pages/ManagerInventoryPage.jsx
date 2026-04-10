import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import ManagerSidebar from "../manager-dashboard/components/ManagerSidebar";
import ManagerTopNav from "../manager-dashboard/components/ManagerTopNav";
import ProductGrid from "../admin-dashoard/adminComp/ProductGrid";
import AddProductModal from "../admin-dashoard/adminComp/AddProductModal";
import "../admin-dashoard/adminComp/Inventory.css";
import { clearLocalUser } from "../utils/auth";

const INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const ManagerInventoryPage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [managerUser, setManagerUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);

  // Load manager user from localStorage
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) {
        navigate("/signin");
        return;
      }

      // Verify with backend to ensure role is current
      const verifyManagerRole = async () => {
        try {
          const token = user.token;
          if (!token) {
            navigate("/signin");
            return;
          }

          const res = await fetch(`${USER_API_BASE}/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.ok) {
            const data = await res.json();
            const userRole = data.user?.role || "";

            if (userRole.toLowerCase() === "manager") {
              setManagerUser(data.user);
            } else {
              toast.push("Access denied. Manager role required.", "error");
              navigate("/signin");
            }
          } else {
            navigate("/signin");
          }
        } catch (e) {
          console.error("Failed to verify manager role:", e);
          // Fallback to localStorage check
          if (user && user.role && user.role.toLowerCase() === "manager") {
            setManagerUser(user);
          } else {
            navigate("/signin");
          }
        }
      };

      verifyManagerRole();
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
      navigate("/signin");
    }
  }, [navigate, toast]);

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

      const data = await res.json();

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
      toast.push(`Error: ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  };

  // Handle Card Click
  const handleCardClick = (product) => {
    // Optional: Show product details or auto-edit
  };

  const handleLogout = () => {
    clearLocalUser();
    window.location.href = "/signin";
  };

  return (
    <div className="manager-dashboard-container bg-white min-h-screen">
      {/* Sidebar */}
      <ManagerSidebar
        currentView="inventory-sale"
        onViewChange={() => {}}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        managerUser={managerUser}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />

      <ManagerTopNav
        managerUser={managerUser}
        sidebarOpen={sidebarOpen}
        sidebarToggle={() => setSidebarOpen(!sidebarOpen)}
        onLogout={handleLogout}
        pageTitle="Product Inventory"
      />

      {/* Main Content Area */}
      <div
        className={`manager-content flex-1 transition-all duration-300 ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-16"
        } pt-20 lg:pt-24`}
      >
        <div className="max-w-7xl mx-auto">
          <div className="inventory-page-container">
            {/* Page Header */}
            <div className="inventory-header">
              <div className="inventory-header-left">
                <h1 className="inventory-title">
                  Product List ({products.length})
                </h1>
                <p className="inventory-title-sub">
                  Manage your salon products and selling inventory
                </p>
              </div>
              <div className="inventory-header-right">
                {/* View Toggle */}
                <div className="view-toggle">
                  <button
                    className={`toggle-btn ${
                      viewMode === "grid" ? "active" : ""
                    }`}
                    onClick={() => setViewMode("grid")}
                    title="Grid view"
                  >
                    ⊞
                  </button>
                  <button
                    className={`toggle-btn ${
                      viewMode === "list" ? "active" : ""
                    }`}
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
              products={products}
              isLoading={loading}
              viewMode={viewMode}
              onAddNew={handleAddNewProduct}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              onCardClick={handleCardClick}
            />
          </div>
        </div>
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
    </div>
  );
};

export default ManagerInventoryPage;
