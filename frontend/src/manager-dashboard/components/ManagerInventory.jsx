import React, { useState } from "react";
import { useToast } from "../../components/Toast";
import { THEME } from "../../config/theme";

const ManagerInventory = () => {
  const [inventory, setInventory] = useState([
    {
      id: 1,
      name: "Hair Shampoo",
      category: "Hair Care",
      quantity: 45,
      minStock: 20,
      price: 8.99,
    },
    {
      id: 2,
      name: "Hair Conditioner",
      category: "Hair Care",
      quantity: 32,
      minStock: 20,
      price: 8.99,
    },
    {
      id: 3,
      name: "Styling Gel",
      category: "Styling",
      quantity: 18,
      minStock: 15,
      price: 6.99,
    },
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    minStock: "",
    price: "",
  });
  const toast = useToast();

  const categories = ["Hair Care", "Styling", "Skincare", "Nail Care", "Other"];

  const lowStockItems = inventory.filter(
    (item) => item.quantity <= item.minStock,
  );
  const totalValue = inventory.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.quantity) {
      toast.push("Please fill in all required fields", "error");
      return;
    }

    const newItem = {
      id: editingItem?.id || Date.now(),
      name: formData.name,
      category: formData.category,
      quantity: parseInt(formData.quantity),
      minStock: parseInt(formData.minStock) || 10,
      price: parseFloat(formData.price) || 0,
    };

    if (editingItem) {
      setInventory(
        inventory.map((item) => (item.id === editingItem.id ? newItem : item)),
      );
      toast.push("Item updated successfully", "success");
    } else {
      setInventory([...inventory, newItem]);
      toast.push("Item added successfully", "success");
    }

    setFormData({
      name: "",
      category: "",
      quantity: "",
      minStock: "",
      price: "",
    });
    setShowAddForm(false);
    setEditingItem(null);
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      quantity: item.quantity.toString(),
      minStock: item.minStock.toString(),
      price: item.price.toString(),
    });
    setShowAddForm(true);
  };

  const handleDeleteItem = (id) => {
    if (confirm("Are you sure you want to delete this item?")) {
      setInventory(inventory.filter((item) => item.id !== id));
      toast.push("Item deleted successfully", "success");
    }
  };

  const handleCloseForm = () => {
    setShowAddForm(false);
    setEditingItem(null);
    setFormData({
      name: "",
      category: "",
      quantity: "",
      minStock: "",
      price: "",
    });
  };

  return (
    <div
      className="p-6 lg:p-8 space-y-6 bg-white"
      style={{ minHeight: "100vh" }}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Inventory Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage salon supplies and inventory
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 rounded-lg text-white transition-colors font-medium"
          style={{ background: THEME.PRIMARY, border: "none" }}
        >
          + Add Item
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          className="rounded-lg border p-6"
          style={{
            background: THEME.ADMIN_TAB_BG,
            borderColor: THEME.BG_LIGHT,
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Items</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {inventory.length}
              </p>
            </div>
            <span>
              <svg
                className="w-8 h-8 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M16 3v4M8 3v4M3 11h18" />
              </svg>
            </span>
          </div>
        </div>
        <div
          className="rounded-lg border p-6"
          style={{
            background: THEME.ADMIN_TAB_BG,
            borderColor: THEME.BG_LIGHT,
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Low Stock Items</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {lowStockItems.length}
              </p>
            </div>
            <span>
              <svg
                className="w-8 h-8 text-yellow-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
            </span>
          </div>
        </div>
        <div
          className="rounded-lg border p-6"
          style={{
            background: THEME.ADMIN_TAB_BG,
            borderColor: THEME.BG_LIGHT,
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Inventory Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${totalValue.toFixed(2)}
              </p>
            </div>
            <span>
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 0V4m0 16v-4" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div
          className="rounded-lg p-4"
          style={{
            background: "#FFF7ED",
            border: `1px solid ${THEME.BG_LIGHT}`,
          }}
        >
          <h3 className="font-semibold text-yellow-900 mb-2">
            Low Stock Alert
          </h3>
          <p className="text-sm text-yellow-800 mb-3">
            The following items are running low:
          </p>
          <ul className="space-y-2">
            {lowStockItems.map((item) => (
              <li key={item.id} className="text-sm text-yellow-800">
                <span className="font-medium">{item.name}</span> -{" "}
                {item.quantity} units (min: {item.minStock})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editingItem ? "Edit Item" : "Add New Item"}
          </h2>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": THEME.PRIMARY }}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": THEME.PRIMARY }}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": THEME.PRIMARY }}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Stock Level
                </label>
                <input
                  type="number"
                  value={formData.minStock}
                  onChange={(e) =>
                    setFormData({ ...formData, minStock: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": THEME.PRIMARY }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": THEME.PRIMARY }}
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={handleCloseForm}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-white transition-colors font-medium"
                style={{ background: THEME.PRIMARY, border: "none" }}
              >
                {editingItem ? "Update Item" : "Add Item"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inventory Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 md:px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Item Name
                </th>
                <th className="px-4 md:px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Category
                </th>
                <th className="px-4 md:px-6 py-3 text-center text-sm font-semibold text-gray-900">
                  Quantity
                </th>
                <th className="px-4 md:px-6 py-3 text-center text-sm font-semibold text-gray-900">
                  Unit Price
                </th>
                <th className="px-4 md:px-6 py-3 text-center text-sm font-semibold text-gray-900">
                  Total Value
                </th>
                <th className="px-4 md:px-6 py-3 text-center text-sm font-semibold text-gray-900">
                  Status
                </th>
                <th className="px-4 md:px-6 py-3 text-center text-sm font-semibold text-gray-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-4 text-center text-gray-600"
                  >
                    No inventory items
                  </td>
                </tr>
              ) : (
                inventory.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {item.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-900 font-medium">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-600">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-900 font-medium">
                      ${(item.quantity * item.price).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.quantity <= item.minStock ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center text-sm space-x-2">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerInventory;
