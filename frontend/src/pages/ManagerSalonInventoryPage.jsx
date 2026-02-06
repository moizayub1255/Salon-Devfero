import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import ManagerSidebar from "../manager-dashboard/components/ManagerSidebar";
import SalonInventoryGrid from "../admin-dashoard/adminComp/SalonInventoryGrid";
import AddSalonInventoryModal from "../admin-dashoard/adminComp/AddSalonInventoryModal";
import "../admin-dashoard/adminComp/SalonInventory.css";

const SALON_INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const ManagerSalonInventoryPage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [managerUser, setManagerUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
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

      const data = await res.json();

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
      toast.push(`Error: ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  };

  // Handle Card Click
  const handleCardClick = (item) => {
    // Optional: Show item details or auto-edit
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
    } catch (e) {}
    window.location.href = "/signin";
  };

  return (
    <div
      className="admin-main-container min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      {/* Sidebar */}
      <ManagerSidebar
        currentView="inventory-salon"
        onViewChange={() => {}}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        managerUser={managerUser}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />

      {/* Top Navigation Bar */}
      <div className="fixed top-0 right-0 left-0 lg:left-64 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-40 h-20 flex items-center px-4 md:px-8 shadow-sm">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </button>
            <h1 className="text-2xl font-bold">Salon Inventory</h1>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Logout
          </button>
        </div>
      </div>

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
                items={items}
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
    </div>
  );
};

export default ManagerSalonInventoryPage;
