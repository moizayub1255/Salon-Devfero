import React, { useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import GeneralSettings from "../admin-dashoard/adminComp/GeneralSettings";
import BusinessHoursSettings from "../admin-dashoard/adminComp/BusinessHoursSettings";
import NotificationSettings from "../admin-dashoard/adminComp/NotificationSettings";
import PaymentSettings from "../admin-dashoard/adminComp/PaymentSettings";
import "../admin-dashoard/adminComp/SettingsPage.css";

const USER_API_BASE =
  import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SettingsPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const toast = useToast();

  // Load admin user from localStorage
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

  // Load settings from backend
  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${USER_API_BASE}/settings`);

      if (!res.ok) {
        throw new Error("Failed to load settings");
      }

      const data = await res.json();

      if (data.success && data.data) {
        setSettings(data.data);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      toast.push("Failed to load settings: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // Save settings to backend
  const saveSettings = async (updatedSettings) => {
    try {
      setSaving(true);
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      const res = await fetch(`${USER_API_BASE}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(updatedSettings),
      });

      const data = await res.json();

      if (data.success) {
        setSettings(data.data);
        toast.push("Settings saved successfully", "success");
        // Dispatch global event to notify other components
        window.dispatchEvent(new Event("settingsChanged"));
        return true;
      } else {
        toast.push(data.message || "Failed to save settings", "error");
        return false;
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.push("Error saving settings: " + error.message, "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-main-container min-h-screen flex flex-col bg-slate-950">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          adminUser={adminUser}
        />
        <TopNav
          title="Settings"
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          adminUser={adminUser}
          onLogout={() => {
            try {
              localStorage.removeItem("user");
            } catch (e) {}
            window.location.href = "/signin";
          }}
        />
        <main className="flex-1 overflow-auto ">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-slate-400">Loading settings...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-main-container min-h-screen flex flex-col bg-slate-950">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        adminUser={adminUser}
      />

      <TopNav
        title="Settings"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        adminUser={adminUser}
        onLogout={() => {
          try {
            localStorage.removeItem("user");
          } catch (e) {}
          window.location.href = "/signin";
        }}
      />

      <main className="flex-1 overflow-auto pt-4 md:ml-64 pb-4">
        <div className="settings-container p-2 sm:p-3 md:p-4 max-w-7xl mx-auto">
          {/* Tab Navigation */}
          <div className="settings-tabs mb-2 border-b border-slate-700">
            <div className="flex gap-2 overflow-x-auto pb-3">
              <button
                onClick={() => setActiveTab("general")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "general"
                    ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30"
                    : "text-slate-400 hover:text-slate-200 bg-slate-800/50"
                }`}
              >
                General Settings
              </button>
              <button
                onClick={() => setActiveTab("businessHours")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "businessHours"
                    ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30"
                    : "text-slate-400 hover:text-slate-200 bg-slate-800/50"
                }`}
              >
                Business Hours
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "notifications"
                    ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30"
                    : "text-slate-400 hover:text-slate-200 bg-slate-800/50"
                }`}
              >
                Notifications
              </button>
              <button
                onClick={() => setActiveTab("payments")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "payments"
                    ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30"
                    : "text-slate-400 hover:text-slate-200 bg-slate-800/50"
                }`}
              >
                Payments
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="settings-content">
            {activeTab === "general" && settings && (
              <GeneralSettings
                settings={settings}
                onSave={saveSettings}
                saving={saving}
              />
            )}

            {activeTab === "businessHours" && settings && (
              <BusinessHoursSettings
                settings={settings}
                onSave={saveSettings}
                saving={saving}
              />
            )}

            {activeTab === "notifications" && settings && (
              <NotificationSettings
                settings={settings}
                onSave={saveSettings}
                saving={saving}
              />
            )}

            {activeTab === "payments" && settings && (
              <PaymentSettings
                settings={settings}
                onSave={saveSettings}
                saving={saving}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
