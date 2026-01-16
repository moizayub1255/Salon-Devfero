import React, { useState, useEffect } from "react";
import { useToast } from "../../components/Toast";

const INVENTORY_API_BASE =
  import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

const InventoryConsumptionModal = ({
  isOpen = false,
  onClose = () => {},
  onSubmit = () => {},
  booking = null,
  isLoading = false,
}) => {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [formData, setFormData] = useState({
    productId: "",
    quantityUsed: "",
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errors, setErrors] = useState({});
  const toast = useToast();

  // Load products when modal opens
  useEffect(() => {
    if (isOpen) {
      loadProducts();
      resetForm();
    }
  }, [isOpen]);

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch(`${INVENTORY_API_BASE}/salon-inventory/items`);

      if (!res.ok) {
        throw new Error("Failed to load products");
      }

      const data = await res.json();
      if (data.success && data.data) {
        setProducts(Array.isArray(data.data) ? data.data : []);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Error loading products:", err);
      toast.push("Failed to load products", "error");
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  const resetForm = () => {
    setFormData({
      productId: "",
      quantityUsed: "",
    });
    setSelectedProduct(null);
    setErrors({});
  };

  const handleProductChange = (e) => {
    const productId = e.target.value;
    setFormData((prev) => ({
      ...prev,
      productId,
    }));

    // Find the selected product
    const product = products.find((p) => p._id === productId);
    setSelectedProduct(product || null);

    if (errors.productId) {
      setErrors((prev) => ({
        ...prev,
        productId: "",
      }));
    }
  };

  const handleQuantityChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      quantityUsed: value,
    }));

    if (errors.quantityUsed) {
      setErrors((prev) => ({
        ...prev,
        quantityUsed: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.productId.trim()) {
      newErrors.productId = "Please select a product";
    }

    if (!formData.quantityUsed) {
      newErrors.quantityUsed = "Please enter quantity used";
    } else if (
      isNaN(formData.quantityUsed) ||
      parseFloat(formData.quantityUsed) <= 0
    ) {
      newErrors.quantityUsed = "Quantity must be a positive number";
    }

    // Check if quantity exceeds available stock
    if (
      selectedProduct &&
      parseFloat(formData.quantityUsed) > selectedProduct.quantity
    ) {
      newErrors.quantityUsed = `Insufficient stock. Available: ${selectedProduct.quantity} ${selectedProduct.unit}`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    await onSubmit({
      productId: formData.productId,
      quantityUsed: parseFloat(formData.quantityUsed),
      productName: selectedProduct?.name,
      productUnit: selectedProduct?.unit,
    });

    resetForm();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black opacity-40" onClick={onClose} />

      {/* Modal */}
      <div className="relative max-w-lg w-full bg-white rounded-lg shadow-2xl p-6 z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              Record Product Usage
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {booking?.name || booking?.userName || "Client"} • Service
              Completed
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            aria-label="Close"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Used <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.productId}
              onChange={handleProductChange}
              disabled={loadingProducts || isLoading}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                errors.productId
                  ? "border-red-500 bg-red-50"
                  : "border-gray-300"
              }`}
            >
              <option value="">
                {loadingProducts ? "Loading products..." : "Select a product"}
              </option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} ({product.quantity} {product.unit})
                </option>
              ))}
            </select>
            {errors.productId && (
              <p className="mt-1 text-sm text-red-600">{errors.productId}</p>
            )}
          </div>

          {/* Product Info */}
          {selectedProduct && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-600 font-medium">Consumption Type</p>
                  <p className="text-gray-800">
                    {selectedProduct.consumptionType === "PARTIAL"
                      ? "Partial (e.g., ml, g)"
                      : "Full Unit"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">Available Stock</p>
                  <p className="text-gray-800">
                    {selectedProduct.quantity} {selectedProduct.unit}
                  </p>
                </div>
                {selectedProduct.brand && (
                  <div className="col-span-2">
                    <p className="text-gray-600 font-medium">Brand</p>
                    <p className="text-gray-800">{selectedProduct.brand}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quantity Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity Used <span className="text-red-500">*</span>
              {selectedProduct && (
                <span className="text-gray-600 font-normal ml-1">
                  ({selectedProduct.unit})
                </span>
              )}
            </label>
            <input
              type="number"
              step={
                selectedProduct?.consumptionType === "PARTIAL" ? "0.1" : "1"
              }
              min="0"
              placeholder={
                selectedProduct?.consumptionType === "PARTIAL"
                  ? "e.g., 10.5 (for ml, g, etc.)"
                  : "e.g., 1 (for units)"
              }
              value={formData.quantityUsed}
              onChange={handleQuantityChange}
              disabled={isLoading || !selectedProduct}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                errors.quantityUsed
                  ? "border-red-500 bg-red-50"
                  : "border-gray-300"
              }`}
            />
            {errors.quantityUsed && (
              <p className="mt-1 text-sm text-red-600">{errors.quantityUsed}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              {selectedProduct?.consumptionType === "PARTIAL"
                ? "Enter decimal values for partial quantities"
                : "Enter whole units only"}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || loadingProducts || !selectedProduct}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
            >
              {isLoading ? "Processing..." : "Record Usage"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventoryConsumptionModal;
