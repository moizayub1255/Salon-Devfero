import React from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../admin-dashoard/Sidebar";

const AdminNotFoundPage = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="flex">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="md:ml-64 w-full p-6 min-w-0 overflow-x-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between mb-4">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-md bg-white shadow-sm"
            aria-label="Open menu"
          >
            <svg
              className="w-6 h-6 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              ></path>
            </svg>
          </button>
          <h1 className="text-xl font-bold">Page Not Available</h1>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="mb-8">
                <h1 className="text-9xl font-bold text-[#3D3D3D]">
                  <span className="text-[#C59D5F]">Coming</span> Soon
                </h1>
                <div className="w-24 h-1 bg-[#C59D5F] mx-auto mt-4 rounded-full"></div>
              </div>

              <div className="mb-12">
                <h2 className="text-3xl font-bold text-[#3D3D3D] mb-4">
                  This Feature is Not Available Yet
                </h2>
                <p className="text-lg text-gray-600 max-w-md mx-auto leading-relaxed">
                  This section is currently under development. We're working
                  hard to bring you this feature soon!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button
                  onClick={() => navigate("/admin")}
                  className="bg-[#C59D5F] text-white px-8 py-3 rounded-full font-semibold hover:bg-amber-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminNotFoundPage;
