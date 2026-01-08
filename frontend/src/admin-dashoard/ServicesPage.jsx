import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import AdminServices from "./adminComp/AdminServices";
import Sidebar from "./Sidebar";
import TopNav from "../components/admin/TopNav";
import "../components/admin/admin-dashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";
const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const ServicesPage = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [adminUser, setAdminUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const toast = useToast();

  // Load admin user info from localStorage
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) {
        setAdminUser(user);
      }
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
    }
  }, []);

  // Logout function
  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("userChanged"));
      toast.push("Logged out successfully", "success");
      navigate("/signin");
    } catch (error) {
      console.error("Logout error:", error);
      toast.push("Error logging out", "error");
    }
  };

  // Load collections and services
  const loadCollections = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/collections`);
      const data = await parseJsonSafely(res);
      if (res.ok && data && data.success) {
        setCollections(data.data || []);
      } else {
        const msg =
          data && data.message
            ? data.message
            : `Error ${res.status} while loading collections`;
        toast.push(msg, "error");
      }
    } catch (err) {
      console.error("Error loading collections:", err);
      toast.push("Failed to load collections", "error");
    }
  };

  // Load staff
  const loadStaff = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      const data = await parseJsonSafely(res);
      if (res.ok && data && data.success && data.data) {
        const staffData = data.data.staff;
        const normalizedStaff = Array.isArray(staffData)
          ? staffData
          : Object.keys(staffData || {}).map((k) => ({
              staffId: k,
              ...(staffData[k] || {}),
            }));
        setStaffUsers(normalizedStaff);
      } else {
        if (!res.ok) console.warn(`loadStaff failed: ${res.status}`);
      }
    } catch (err) {
      console.error("Error loading staff:", err);
    }
  };

  // Load leave requests
  const loadLeaveRequests = async () => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) return;

      try {
        const res = await fetch(`${USER_API_BASE}/leave-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setLeaveRequests(data.data?.requests || []);
          return;
        }
      } catch (e) {
        console.log("Backend leave requests not available");
      }

      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]"
      );
      setLeaveRequests(requests);
    } catch (error) {
      console.error("Error loading leave requests:", error);
    }
  };

  // Handle approve leave
  const handleApproveLeave = async (leaveId) => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      try {
        const res = await fetch(
          `${USER_API_BASE}/leave-requests/${leaveId}/approve`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ approvedBy: adminUser?._id }),
          }
        );

        if (res.ok) {
          toast.push("Leave request approved", "success");
          loadLeaveRequests();
          return;
        }
      } catch (e) {
        console.log("Backend approval not available");
      }

      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]"
      );
      const updated = requests.map((r) =>
        r.id === leaveId || r._id === leaveId
          ? {
              ...r,
              status: "Approved",
              approvedBy: adminUser?._id,
              approvedAt: new Date().toISOString(),
            }
          : r
      );
      localStorage.setItem("leaveRequests", JSON.stringify(updated));
      setLeaveRequests(updated);
      toast.push("Leave request approved", "success");
    } catch (error) {
      console.error("Error approving leave:", error);
      toast.push("Error approving leave request", "error");
    }
  };

  // Handle reject leave
  const handleRejectLeave = async (leaveId, reason = "") => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;

      if (!token) {
        toast.push("Authentication required", "error");
        return;
      }

      try {
        const res = await fetch(
          `${USER_API_BASE}/leave-requests/${leaveId}/reject`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              rejectionReason: reason,
              rejectedBy: adminUser?._id,
            }),
          }
        );

        if (res.ok) {
          toast.push("Leave request rejected", "success");
          loadLeaveRequests();
          return;
        }
      } catch (e) {
        console.log("Backend rejection not available");
      }

      const requests = JSON.parse(
        localStorage.getItem("leaveRequests") || "[]"
      );
      const updated = requests.map((r) =>
        r.id === leaveId || r._id === leaveId
          ? {
              ...r,
              status: "Rejected",
              rejectionReason: reason,
              rejectedBy: adminUser?._id,
              rejectedAt: new Date().toISOString(),
            }
          : r
      );
      localStorage.setItem("leaveRequests", JSON.stringify(updated));
      setLeaveRequests(updated);
      toast.push("Leave request rejected", "success");
    } catch (error) {
      console.error("Error rejecting leave:", error);
      toast.push("Error rejecting leave request", "error");
    }
  };

  // Create collection
  const handleCreateCollection = async (collectionName) => {
    try {
      const res = await fetch(`${API_BASE}/admin/collections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: collectionName }),
      });
      const data = await parseJsonSafely(res);
      if (res.ok && data && data.success) {
        toast.push("Collection created", "success");
        loadCollections();
        return;
      }
      const msg =
        data && data.message
          ? data.message
          : `Error ${res.status} creating collection`;
      toast.push(msg || "Failed to create collection", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to create collection", "error");
    }
  };

  // Update collection
  const handleUpdateCollection = async (collectionId, name) => {
    try {
      const res = await fetch(`${API_BASE}/admin/collections/${collectionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Collection updated", "success");
        loadCollections();
        return;
      }
      toast.push(data.message || "Failed to update collection", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update collection", "error");
    }
  };

  // Delete collection
  const handleDeleteCollection = async (collectionId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/collections/${collectionId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Collection deleted", "success");
        loadCollections();
        return;
      }
      toast.push(data.message || "Failed to delete collection", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to delete collection", "error");
    }
  };

  // Create service
  const handleCreateService = async (serviceData) => {
    try {
      // Check if serviceData is FormData (for image uploads)
      const isFormData = serviceData instanceof FormData;

      const options = {
        method: "POST",
      };

      if (isFormData) {
        // FormData handles multipart/form-data automatically
        options.body = serviceData;
      } else {
        // Regular JSON for backward compatibility
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(serviceData);
      }

      const res = await fetch(`${API_BASE}/admin/services`, options);
      const data = await parseJsonSafely(res);
      if (res.ok && data && data.success) {
        toast.push("Service created", "success");
        loadCollections();
        return;
      }
      const msg =
        data && data.message
          ? data.message
          : `Error ${res.status} creating service`;
      toast.push(msg || "Failed to create service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to create service", "error");
    }
  };

  // Update service
  const handleUpdateService = async (serviceId, updates) => {
    try {
      // Check if updates is FormData (for image uploads)
      const isFormData = updates instanceof FormData;

      const options = {
        method: "PUT",
      };

      if (isFormData) {
        // FormData handles multipart/form-data automatically
        options.body = updates;
      } else {
        // Regular JSON for backward compatibility
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(updates);
      }

      const res = await fetch(
        `${API_BASE}/admin/services/${serviceId}`,
        options
      );
      const data = await parseJsonSafely(res);
      if (res.ok && data && data.success) {
        toast.push("Service updated", "success");
        loadCollections();
        return;
      }
      const msg =
        data && data.message
          ? data.message
          : `Error ${res.status} updating service`;
      toast.push(msg || "Failed to update service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to update service", "error");
    }
  };

  // Delete service
  const handleDeleteService = async (serviceId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/services/${serviceId}`, {
        method: "DELETE",
      });
      const data = await parseJsonSafely(res);
      if (res.ok && data && data.success) {
        toast.push("Service deleted", "success");
        loadCollections();
        return;
      }
      const msg =
        data && data.message
          ? data.message
          : `Error ${res.status} deleting service`;
      toast.push(msg || "Failed to delete service", "error");
    } catch (e) {
      console.error(e);
      toast.push("Failed to delete service", "error");
    }
  };

  // Initialize data
  useEffect(() => {
    loadCollections();
    loadStaff();
    loadLeaveRequests();
  }, []);

  // Poll for real-time updates
  useEffect(() => {
    const iv = setInterval(() => {
      loadCollections();
      loadStaff();
      loadLeaveRequests();
    }, 30000); // reduce polling to every 30s to avoid rate limits
    return () => clearInterval(iv);
  }, []);

  // Helper: safely parse JSON, returning parsed object or a fallback with raw text
  async function parseJsonSafely(res) {
    try {
      const text = await res.text();
      try {
        return text ? JSON.parse(text) : null;
      } catch (e) {
        return { success: false, message: text || `HTTP ${res.status}` };
      }
    } catch (e) {
      return {
        success: false,
        message: `Failed to read response: ${e.message}`,
      };
    }
  }

  return (
    <div className="admin-main-container">
      <div className="relative min-h-screen">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col">
          <TopNav
            title="Services"
            adminUser={adminUser}
            onLogout={handleLogout}
            leaveRequests={leaveRequests}
            onViewAllLeave={() => {}}
            onApproveLeave={handleApproveLeave}
            onRejectLeave={handleRejectLeave}
            mobileMenuOpen={mobileOpen}
            setMobileMenuOpen={setMobileOpen}
          />

<<<<<<< Updated upstream
        <main className="main-content">
          <div className="navbar-wrapper">
            <div
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4"
              style={{ margin: "12px 12px 0" }}
            >
              <TopNav
                title="Services"
                adminUser={adminUser}
                onLogout={handleLogout}
                leaveRequests={leaveRequests}
                onViewAllLeave={() => {}}
                onApproveLeave={handleApproveLeave}
                onRejectLeave={handleRejectLeave}
              />
            </div>
          </div>

          <div className="main-wrapper">
            <div className="content-area">
=======
          <main className="flex-1 overflow-auto pt-20 p-2 md:p-4 md:ml-64">
            <div className="max-w-7xl mx-auto">
>>>>>>> Stashed changes
              <AdminServices
                collections={collections}
                staffUsers={staffUsers}
                onCreateCollection={handleCreateCollection}
                onUpdateCollection={handleUpdateCollection}
                onDeleteCollection={handleDeleteCollection}
                onCreateService={handleCreateService}
                onUpdateService={handleUpdateService}
                onDeleteService={handleDeleteService}
                loadCollections={loadCollections}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
