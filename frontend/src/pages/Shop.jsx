import React from "react";
import Layout from "../components/Layout";

const Shop = () => {
  const products = [
    {
      id: 1,
      title: "Luxury Nail Polish Set",
      image: "/grid1.webp",
      previousPrice: "£45.00",
      price: "£38.00",
    },
    {
      id: 2,
      title: "Professional Nail Care Kit",
      image: "/grid1.webp",
      previousPrice: "£65.00",
      price: "£52.00",
    },
    {
      id: 3,
      title: "Premium Cuticle Oil",
      image: "/grid1.webp",
      previousPrice: "£25.00",
      price: "£20.00",
    },
    {
      id: 4,
      title: "Gel Nail Extension Kit",
      image: "/grid1.webp",
      previousPrice: "£85.00",
      price: "£75.00",
    },
    {
      id: 5,
      title: "Nail Art Stamping Set",
      image: "/grid1.webp",
      previousPrice: "£35.00",
      price: "£28.00",
    },
    {
      id: 6,
      title: "Hand Care Treatment",
      image: "/grid1.webp",
      previousPrice: "£40.00",
      price: "£32.00",
    },
    {
      id: 7,
      title: "Nail Strengthener Kit",
      image: "/grid1.webp",
      previousPrice: "£30.00",
      price: "£24.00",
    },
    {
      id: 8,
      title: "Professional Manicure Set",
      image: "/grid1.webp",
      previousPrice: "£55.00",
      price: "£45.00",
    },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-[#F7E9E3] to-white">
        <div className="bg-white py-16 lg:py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl lg:text-6xl font-bold text-[#3D3D3D] mb-4">
              Our Products
            </h1>
            <div className="w-24 h-1 bg-[#C59D5F] mx-auto mb-6"></div>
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
              <select className="bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#C59D5F]">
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
                            ? "bg-[#732E9B] text-white"
                            : product.badge === "New"
                            ? "bg-green-500 text-white"
                            : product.badge === "Popular"
                            ? "bg-blue-500 text-white"
                            : "bg-[#C59D5F] text-white"
                        }`}
                      >
                        {product.badge}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0  transition-all duration-300 flex items-center justify-center">
                    <button className="bg-[#C59D5F] cursor-pointer text-white px-6 py-2 rounded-full font-semibold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                      Quick View
                    </button>
                  </div>
                </div>

                <div className="p-4 lg:p-6">
                  <h3 className="text-lg font-semibold text-[#3D3D3D] mb-3 line-clamp-2 group-hover:text-[#C59D5F] transition-colors">
                    {product.title}
                  </h3>

                  <div className="flex items-center gap-2">
                    {product.previousPrice && (
                      <span className="text-gray-400 line-through text-sm">
                        {product.previousPrice}
                      </span>
                    )}
                    <span className="text-xl font-bold text-[#C59D5F]">
                      {product.price}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12 lg:mt-16">
            <button className="bg-[#C59D5F] cursor-pointer text-white px-8 py-3 rounded-full font-semibold hover:bg-amber-600 transition-all duration-300 transform hover:scale-105">
              Load More Products
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Shop;
