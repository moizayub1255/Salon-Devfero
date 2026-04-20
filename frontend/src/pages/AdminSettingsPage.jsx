import React, { useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";
import Sidebar from "../admin-dashoard/Sidebar";
import TopNav from "../components/admin/TopNav";
import EditProfileModal from "../admin-dashoard/components/EditProfileModal";
import GeneralSettings from "../admin-dashoard/adminComp/GeneralSettings";
import BusinessHoursSettings from "../admin-dashoard/adminComp/BusinessHoursSettings";
import NotificationSettings from "../admin-dashoard/adminComp/NotificationSettings";
import PaymentSettings from "../admin-dashoard/adminComp/PaymentSettings";
import { clearLocalUser } from "../utils/auth";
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
  const [showEditProfile, setShowEditProfile] = useState(false);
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
      <div className="admin-main-container min-h-screen flex flex-col bg-white">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          adminUser={adminUser}
          onEditProfile={() => setShowEditProfile(true)}
        />
        <TopNav
          title="Settings"
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          adminUser={adminUser}
          onLogout={() => {
            clearLocalUser();
            window.location.href = "/signin";
          }}
        />
        <main className="flex-1 overflow-auto ">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-gray-400">Loading settings...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-main-container min-h-screen flex flex-col bg-white">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        adminUser={adminUser}
        onEditProfile={() => setShowEditProfile(true)}
      />

      <TopNav
        title="Settings"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        adminUser={adminUser}
        onLogout={() => {
          clearLocalUser();
          window.location.href = "/signin";
        }}
      />

      <main className="flex-1 overflow-auto pt-4 md:ml-64 pb-4 bg-white">
        <div className="settings-container p-2 sm:p-3 md:p-4 max-w-7xl mx-auto">
          {/* Tab Navigation */}
          <div className="settings-tabs mb-2 border-b border-gray-200">
            <div className="flex gap-2 overflow-x-auto pb-3">
              <button
                onClick={() => setActiveTab("general")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "general"
                    ? "text-white shadow-lg"
                    : "text-black hover:text-gray-700 bg-gray-100"
                }`}
                style={
                  activeTab === "general"
                    ? {
                        background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                        boxShadow: `0 4px 6px rgba(212, 51, 101, 0.15)`,
                        color: "#ffffff",
                      }
                    : {}
                }
              >
                General Settings
              </button>
              <button
                onClick={() => setActiveTab("businessHours")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "businessHours"
                    ? "text-white shadow-lg"
                    : "text-black hover:text-gray-700 bg-gray-100"
                }`}
                style={
                  activeTab === "businessHours"
                    ? {
                        background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                        boxShadow: "0 4px 6px rgba(212, 51, 101, 0.15)",
                        color: "#ffffff",
                      }
                    : {}
                }
              >
                Business Hours
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "notifications"
                    ? "text-white shadow-lg"
                    : "text-black hover:text-gray-700 bg-gray-100"
                }`}
                style={
                  activeTab === "notifications"
                    ? {
                        background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                        color: "#ffffff",
                        boxShadow: "0 4px 6px rgba(212, 51, 101, 0.15)",
                      }
                    : {}
                }
              >
                Notifications
              </button>
              <button
                onClick={() => setActiveTab("payments")}
                className={`settings-tab px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === "payments"
                    ? "text-white shadow-lg"
                    : "text-black hover:text-gray-700 bg-gray-100"
                }`}
                style={
                  activeTab === "payments"
                    ? {
                        background: `linear-gradient(135deg, ${THEME.SECONDARY}, ${THEME.SECONDARY}dd)`,
                        color: "#ffffff",
                        boxShadow: "0 4px 6px rgba(212, 51, 101, 0.15)",
                      }
                    : {}
                }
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

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialUser={adminUser}
      />
    </div>
  );
};

export default SettingsPage;
