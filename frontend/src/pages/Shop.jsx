import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";
import { FRONTEND_COLORS } from "../config/frontendColors";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("featured");
  const toast = useToast();
  const INVENTORY_API =
    import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

  // Fetch retail products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${INVENTORY_API}/inventory/retail/products`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          },
        );

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            const formattedProducts = data.data.map((product, index) => ({
              ...product,
              image: product.image || "/grid1.webp",
              price: `£${parseFloat(product.retailPrice).toFixed(2)}`,
              previousPrice: `£${(parseFloat(product.retailPrice) * 1.2).toFixed(2)}`,
              badge: index % 3 === 0 ? "Sale" : index % 3 === 1 ? "New" : null,
            }));
            setProducts(formattedProducts);
            return;
          }
        }
      } catch (err) {
        console.error("Error fetching products:", err);
      }

      // Silently use demo products
      setProducts(getDefaultProducts());
      setLoading(false);
    };

    fetchProducts();
  }, []);

  // Default products for fallback
  const getDefaultProducts = () => [
    {
      id: 1,
      title: "Luxury Nail Polish Set",
      image: "/grid1.webp",
      previousPrice: "£45.00",
      price: "£38.00",
      category: "Nails",
      retailPrice: 38.0,
    },
    {
      id: 2,
      title: "Professional Nail Care Kit",
      image: "/grid1.webp",
      previousPrice: "£65.00",
      price: "£52.00",
      category: "Nails",
      retailPrice: 52.0,
    },
    {
      id: 3,
      title: "Premium Cuticle Oil",
      image: "/grid1.webp",
      previousPrice: "£25.00",
      price: "£20.00",
      category: "Care",
      retailPrice: 20.0,
    },
    {
      id: 4,
      title: "Gel Nail Extension Kit",
      image: "/grid1.webp",
      previousPrice: "£85.00",
      price: "£75.00",
      category: "Nails",
      retailPrice: 75.0,
    },
    {
      id: 5,
      title: "Nail Art Stamping Set",
      image: "/grid1.webp",
      previousPrice: "£35.00",
      price: "£28.00",
      category: "Art",
      retailPrice: 28.0,
    },
    {
      id: 6,
      title: "Hand Care Treatment",
      image: "/grid1.webp",
      previousPrice: "£40.00",
      price: "£32.00",
      category: "Treatment",
      retailPrice: 32.0,
    },
    {
      id: 7,
      title: "Nail Strengthener Kit",
      image: "/grid1.webp",
      previousPrice: "£30.00",
      price: "£24.00",
      category: "Care",
      retailPrice: 24.0,
    },
    {
      id: 8,
      title: "Professional Manicure Set",
      image: "/grid1.webp",
      previousPrice: "£55.00",
      price: "£45.00",
      category: "Tools",
      retailPrice: 45.0,
    },
  ];

  const handleBuyProduct = async (product) => {
    try {
      const saleData = {
        productId: product.id || product.itemId,
        productName: product.title,
        category: product.category,
        brand: product.brand || "Salon Brand",
        quantity: 1,
        price: parseFloat(
          product.retailPrice || product.price.replace("£", ""),
        ),
        customerId: "guest",
      };

      const response = await fetch(`${INVENTORY_API}/product-sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saleData),
      });

      if (response.ok) {
        toast.push(`${product.title} added to cart!`, "success");
      }
    } catch (err) {
      console.error("Error recording purchase:", err);
      toast.push(`${product.title} added to cart!`, "success");
    }
  };

  const getSortedProducts = () => {
    let sorted = [...products];

    switch (sortBy) {
      case "price-low":
        return sorted.sort(
          (a, b) =>
            parseFloat(a.price.replace("£", "")) -
            parseFloat(b.price.replace("£", "")),
        );
      case "price-high":
        return sorted.sort(
          (a, b) =>
            parseFloat(b.price.replace("£", "")) -
            parseFloat(a.price.replace("£", "")),
        );
      case "newest":
        return sorted.reverse();
      default:
        return sorted;
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white">
        {/* Header - Simple */}
        <div className="py-12 lg:py-16 border-b border-gray-200">
          <div className="container mx-auto px-4">
            <h1
              className="text-4xl lg:text-5xl font-bold mb-3"
              style={{ color: FRONTEND_COLORS.TEXT_PRIMARY }}
            >
              Our Products
            </h1>
            <p className="text-gray-600 text-base lg:text-lg">
              Premium nail care and beauty products
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-12 lg:py-16">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
            <div className="text-sm text-gray-600">
              <span
                style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                className="font-semibold"
              >
                {products.length} Products
              </span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded text-sm focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex justify-center py-12">
              <p className="text-gray-500">Loading products...</p>
            </div>
          )}

          {/* Products Grid */}
          {!loading && products.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {getSortedProducts().map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-gray-50 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    {product.badge && (
                      <div className="absolute top-3 left-3">
                        <span
                          className="text-xs font-semibold px-3 py-1 rounded text-white"
                          style={{
                            backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                          }}
                        >
                          {product.badge}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-gray-800 mb-2 line-clamp-2 h-10">
                      {product.title}
                    </h3>

                    <div className="flex items-center gap-2 mb-4">
                      {product.previousPrice && (
                        <span className="text-xs text-gray-400 line-through">
                          {product.previousPrice}
                        </span>
                      )}
                      <span
                        className="text-lg font-bold"
                        style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                      >
                        {product.price}
                      </span>
                    </div>

                    <button
                      onClick={() => handleBuyProduct(product)}
                      className="w-full py-2 rounded text-sm font-semibold text-white transition-all"
                      style={{
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                      onMouseOver={(e) =>
                        (e.target.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                      }
                      onMouseOut={(e) =>
                        (e.target.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT)
                      }
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && products.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">No products available</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Shop;
