import React from "react";
import { Link } from "react-router-dom";
import Layout from "./Layout";

const NotFoundPage = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br p-4 from-[#F7E9E3] to-white flex items-center justify-center px-4">
        <div className="max-w-2xl w-full text-center">
          <div className="mb-8">
            <h1 className="text-9xl font-bold text-[#3D3D3D] relative">
              4<span className="text-[#C59D5F] animate-pulse">0</span>4
            </h1>
            <div className="w-24 h-1 bg-[#C59D5F] mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="mb-12">
            <h2 className="text-3xl font-bold text-[#3D3D3D] mb-4">
              Oops! Page Not Found
            </h2>
            <p className="text-lg text-gray-600 max-w-md mx-auto leading-relaxed">
              The page you're looking for seems to have wandered off. Don't
              worry, let's get you back to beautiful hair and styling!
            </p>
          </div>

          {/* <div className="mb-12 relative">
            <div className="w-48 h-48 mx-auto relative">
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="w-32 h-8 bg-[#3D3D3D] rounded-full"></div>
                <div className="w-4 h-12 bg-[#C59D5F] rounded-full absolute -right-2 top-1/2 transform -translate-y-1/2"></div>
              </div>

              <div className="absolute top-8 left-12 w-1 h-6 bg-[#C59D5F] rounded-full animate-bounce"></div>
              <div
                className="absolute top-12 right-16 w-1 h-8 bg-[#C59D5F] rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
              <div
                className="absolute bottom-16 left-20 w-1 h-7 bg-[#C59D5F] rounded-full animate-bounce"
                style={{ animationDelay: "0.4s" }}
              ></div>
            </div>
          </div> */}

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <Link
              to="/"
              className="bg-[#C59D5F] text-white px-8 py-3 rounded-full font-semibold hover:bg-amber-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl min-w-48 text-center"
            >
              Back to Home
            </Link>

            <Link
              to="/shop"
              className="border-2 border-[#3D3D3D] text-[#3D3D3D] px-8 py-3 rounded-full font-semibold hover:bg-[#3D3D3D] hover:text-white transition-all duration-300 transform hover:scale-105 min-w-48 text-center"
            >
              Explore Shop
            </Link>
          </div>

          {/* Quick Links */}
          {/* <div className="border-t border-gray-200 pt-8">
          <p className="text-gray-500 mb-4">Quick Links</p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link to="/services" className="text-[#C59D5F] hover:text-amber-600 transition-colors">
              Services
            </Link>
            <Link to="/find-salon" className="text-[#C59D5F] hover:text-amber-600 transition-colors">
              Find a Salon
            </Link>
            <Link to="/lookbook" className="text-[#C59D5F] hover:text-amber-600 transition-colors">
              Lookbook
            </Link>
            <Link to="/help" className="text-[#C59D5F] hover:text-amber-600 transition-colors">
              Help Center
            </Link>
          </div>
        </div> */}

          <div className="absolute bottom-8 left-8 w-4 h-4 bg-[#C59D5F] rounded-full opacity-20 animate-ping"></div>
          <div className="absolute top-8 right-8 w-3 h-3 bg-[#C59D5F] rounded-full opacity-30 animate-pulse"></div>
          <div className="absolute top-1/4 left-10 w-2 h-2 bg-[#3D3D3D] rounded-full opacity-40"></div>
        </div>
      </div>
    </Layout>
  );
};

export default NotFoundPage;
