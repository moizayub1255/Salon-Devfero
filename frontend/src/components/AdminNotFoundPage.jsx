import React from "react";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";

// Neutral admin placeholder for routes previously showing "Coming Soon".
// This keeps the admin background and layout but removes the explicit
// "Coming Soon" messaging per request.
const AdminNotFoundPage = () => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div
      className="admin-main-container min-h-screen"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="w-full p-6 min-w-0 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="card rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
            <TopNav
              title="Admin"
              adminUser={
                (JSON.parse(localStorage.getItem("user") || "null") || {})
                  .user || JSON.parse(localStorage.getItem("user") || "null")
              }
              onLogout={() => {
                try {
                  localStorage.removeItem("user");
                } catch (e) {}
                window.location.href = "/signin";
              }}
            />
          </div>

          <div className="card rounded-xl shadow-sm border border-gray-100 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Admin</h1>
            <p className="text-gray-600">This section is currently empty.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminNotFoundPage;
