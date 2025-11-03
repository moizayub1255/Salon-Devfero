import React from "react";
import { Link } from "react-router-dom";

const Header = () => {
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 text-center">
            <Link
              to="/"
              className="text-3xl flex justify-center items-center font-bold text-[#3D3D3D] cursor-pointer"
            >
              TOWNHOUSE
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex space-x-3">
              <Link to="/booking" className="bg-[#C59D5F] cursor-pointer text-white px-6 py-2 rounded-full font-semibold hover:bg-amber-600 transition-colors">
                BOOK
              </Link>
              <button className="border-2 cursor-pointer border-[#3D3D3D] text-[#3D3D3D] px-6 py-2 rounded-full font-semibold hover:bg-[#3D3D3D] hover:text-white transition-colors">
                SHOP
              </button>
            </div>

            <div className="cursor-pointer">
              <svg
                className="w-6 h-6 text-[#3D3D3D]"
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
          </div>
        </div>

        <div className="lg:hidden flex justify-center items-center mt-4 w-full">
          <div className="flex justify-center items-center gap-4 w-full max-w-xs">
            <button className="bg-[#C59D5F] text-white px-6 py-2 rounded-full font-semibold hover:bg-amber-600 transition-colors flex-1 text-center">
              BOOK
            </button>
            <button className="border-2 border-[#3D3D3D] text-[#3D3D3D] px-6 py-2 rounded-full font-semibold hover:bg-[#3D3D3D] hover:text-white transition-colors flex-1 text-center">
              SHOP
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
