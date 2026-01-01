import { createContext, useContext, useEffect, useState } from "react";

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const USER_API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

  // If running in production and VITE_USER_API isn't set, warn the deployer
  if (!import.meta.env.VITE_USER_API && typeof window !== "undefined") {
    const host = window.location.hostname || "";
    if (host !== "localhost" && host !== "127.0.0.1") {
      console.warn(
        "VITE_USER_API is not set for production. Set VITE_USER_API to your backend base URL (e.g. https://api.example.com/api) in the deployment environment to avoid 404s for /api/settings"
      );
    }
  }

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${USER_API_BASE}/settings`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data) {
          setSettings(data.data);
          // Store in localStorage for quick access
          localStorage.setItem("salonSettings", JSON.stringify(data.data));
        }
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
      // Try to load from localStorage
      const cached = localStorage.getItem("salonSettings");
      if (cached) {
        setSettings(JSON.parse(cached));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();

    // Listen for settings changes from other components
    const handleSettingsChanged = () => {
      loadSettings();
    };

    window.addEventListener("settingsChanged", handleSettingsChanged);
    return () =>
      window.removeEventListener("settingsChanged", handleSettingsChanged);
  }, []);

  const value = {
    settings,
    loading,
    refreshSettings: loadSettings,

    // Helper methods for easy access to specific settings
    getSalonName: () => settings?.salonName || "Salon Name",
    getSalonPhone: () => settings?.salonPhone || "",
    getSalonEmail: () => settings?.salonEmail || "",
    getSalonAddress: () => settings?.salonAddress || "",
    getSalonWhatsapp: () => settings?.salonWhatsapp || "",
    getSalonLogo: () => settings?.salonLogo || null,
    getTimezone: () => settings?.timezone || "UTC",
    getCurrency: () => settings?.currency || "USD",

    // Logo and name combined - for header display
    getLogoAndName: () => ({
      logo: settings?.salonLogo || null,
      name: settings?.salonName || "Salon Name",
    }),
    shouldShowLogo: () => !!settings?.salonLogo,
    shouldShowName: () => !!settings?.salonName,

    // Business hours helpers
    getBusinessHours: () => settings?.businessHours || {},
    isOpenOn: (dayOfWeek) => {
      const day = dayOfWeek.toLowerCase();
      return settings?.businessHours?.[day]?.isOpen ?? true;
    },
    getOpeningTime: (dayOfWeek) => {
      const day = dayOfWeek.toLowerCase();
      return settings?.businessHours?.[day]?.openingTime || "09:00";
    },
    getClosingTime: (dayOfWeek) => {
      const day = dayOfWeek.toLowerCase();
      return settings?.businessHours?.[day]?.closingTime || "18:00";
    },
    isWithinBusinessHours: (dayOfWeek, time) => {
      const day = dayOfWeek.toLowerCase();
      const dayHours = settings?.businessHours?.[day];

      if (!dayHours || !dayHours.isOpen) {
        return false;
      }

      const [hours, minutes] = time.split(":").map(Number);
      const timeInMinutes = hours * 60 + minutes;

      const [openHours, openMinutes] = dayHours.openingTime
        .split(":")
        .map(Number);
      const openInMinutes = openHours * 60 + openMinutes;

      const [closeHours, closeMinutes] = dayHours.closingTime
        .split(":")
        .map(Number);
      const closeInMinutes = closeHours * 60 + closeMinutes;

      return timeInMinutes >= openInMinutes && timeInMinutes <= closeInMinutes;
    },

    // Notification settings helpers
    getNotificationSettings: () =>
      settings?.notificationSettings || {
        emailNotifications: true,
        whatsappNotifications: false,
        smsNotifications: false,
      },
    isEmailNotificationsEnabled: () =>
      settings?.notificationSettings?.emailNotifications ?? true,
    isWhatsappNotificationsEnabled: () =>
      settings?.notificationSettings?.whatsappNotifications ?? false,
    isSmsNotificationsEnabled: () =>
      settings?.notificationSettings?.smsNotifications ?? false,

    // Payment settings helpers
    getPaymentSettings: () =>
      settings?.paymentSettings || {
        cashPaymentEnabled: true,
        onlinePaymentEnabled: false,
        advancePaymentPercentage: 30,
      },
    isCashPaymentEnabled: () =>
      settings?.paymentSettings?.cashPaymentEnabled ?? true,
    isOnlinePaymentEnabled: () =>
      settings?.paymentSettings?.onlinePaymentEnabled ?? false,
    getAdvancePaymentPercentage: () =>
      settings?.paymentSettings?.advancePaymentPercentage ?? 30,

    // Staff settings helpers
    getStaffSettings: () =>
      settings?.staffSettings || { allowStaffAccounts: true },
    areStaffAccountsAllowed: () =>
      settings?.staffSettings?.allowStaffAccounts ?? true,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;
