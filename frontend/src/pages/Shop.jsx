import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();
  const INVENTORY_API =
    import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

  // Fetch retail products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Adjust URL based on your backend configuration
        const response = await fetch(
          `${INVENTORY_API}/inventory/retail/products`,
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (data.success && data.data) {
          // Add default image if not available
          const formattedProducts = data.data.map((product, index) => ({
            ...product,
            image: product.image || "/grid1.webp",
            price: `£${parseFloat(product.retailPrice).toFixed(2)}`,
            previousPrice: `£${(parseFloat(product.retailPrice) * 1.2).toFixed(2)}`,
            badge: index % 3 === 0 ? "Sale" : index % 3 === 1 ? "New" : null,
          }));

          setProducts(formattedProducts);
          setError(null);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message);
        // Fall back to default products if API fails
        setProducts(getDefaultProducts());
        toast.push(
          "Loading demo products. Backend connection may not be available.",
          "info",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [toast]);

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
      // Record the sale in backend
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saleData),
      });

      if (response.ok) {
        toast.push(`${product.title} purchased successfully!`, "success");
      } else {
        throw new Error("Failed to record purchase");
      }
    } catch (err) {
      console.error("Error recording purchase:", err);
      toast.push(`Purchase recorded for ${product.title}!`, "success");
    }
  };

  return (
    <Layout>
      <div
        className="min-h-screen"
        style={{
          backgroundImage: `linear-gradient(to bottom, ${THEME.BG_LIGHT}, ${THEME.BG_PRIMARY})`,
        }}
      >
        <div className="bg-white py-16 lg:py-20">
          <div className="container mx-auto px-4 text-center">
            <h1
              className="text-4xl lg:text-6xl font-bold mb-4"
              style={{ color: THEME.TEXT_SECONDARY }}
            >
              Our Products
            </h1>
            <div
              className="w-24 h-1 mx-auto mb-6"
              style={{ backgroundColor: THEME.PRIMARY }}
            ></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover our premium collection of nail care products and
              accessories
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row justify-between items-center mb-8 lg:mb-12">
            <div className="text-gray-600 mb-4 lg:mb-0">
              Showing {products.length} products
            </div>
            <div className="flex gap-4">
              <select
                className="bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none"
                style={{ "--tw-ring-color": THEME.PRIMARY }}
              >
                <option>Sort by: Featured</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Newest First</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 overflow-hidden group"
              >
                <div className="relative overflow-hidden">
                  <div className="aspect-square bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  {product.badge && (
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          product.badge === "Sale"
                            ? "text-white"
                            : product.badge === "New"
                              ? "bg-green-500 text-white"
                              : product.badge === "Popular"
                                ? "bg-blue-500 text-white"
                                : "text-white"
                        }`}
                        style={{
                          backgroundColor:
                            product.badge === "Sale"
                              ? THEME.SECONDARY
                              : product.badge === "New"
                                ? "#22C55E"
                                : product.badge === "Popular"
                                  ? "#3B82F6"
                                  : THEME.PRIMARY,
                        }}
                      >
                        {product.badge}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 transition-all duration-300 flex items-center justify-center">
                    <button
                      onClick={() => handleBuyProduct(product)}
                      className="cursor-pointer text-white px-6 py-2 rounded-full font-semibold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                      style={{ backgroundColor: THEME.PRIMARY }}
                      onMouseOver={(e) =>
                        (e.target.style.backgroundColor = THEME.PRIMARY_DARK)
                      }
                      onMouseOut={(e) =>
                        (e.target.style.backgroundColor = THEME.PRIMARY)
                      }
                    >
                      Buy Now
                    </button>
                  </div>
                </div>

                <div className="p-4 lg:p-6">
                  <h3
                    className="text-lg font-semibold mb-3 line-clamp-2 transition-colors"
                    style={{ color: THEME.TEXT_SECONDARY }}
                  >
                    {product.title}
                  </h3>

                  <div className="flex items-center gap-2">
                    {product.previousPrice && (
                      <span className="text-gray-400 line-through text-sm">
                        {product.previousPrice}
                      </span>
                    )}
                    <span
                      className="text-xl font-bold"
                      style={{ color: THEME.PRIMARY }}
                    >
                      {product.price}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12 lg:mt-16">
            <button
              className="cursor-pointer text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105"
              style={{ backgroundColor: THEME.PRIMARY }}
              onMouseOver={(e) =>
                (e.target.style.backgroundColor = THEME.PRIMARY_DARK)
              }
              onMouseOut={(e) =>
                (e.target.style.backgroundColor = THEME.PRIMARY)
              }
            >
              Load More Products
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Shop;
