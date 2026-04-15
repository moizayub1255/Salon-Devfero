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

  const envUserApi = import.meta.env.VITE_USER_API?.trim();
  const USER_API_BASE =
    envUserApi || (import.meta.env.PROD ? "/api" : "http://localhost:4002/api");

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${USER_API_BASE}/settings`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data) {
          // Force online payments disabled
          const updatedSettings = {
            ...data.data,
            paymentSettings: {
              ...data.data.paymentSettings,
              onlinePaymentEnabled: false, // Permanently disabled
            },
          };
          setSettings(updatedSettings);
          // Store in localStorage for quick access
          localStorage.setItem(
            "salonSettings",
            JSON.stringify(updatedSettings),
          );
        }
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
      // Try to load from localStorage
      const cached = localStorage.getItem("salonSettings");
      if (cached) {
        const parsed = JSON.parse(cached);
        const updatedSettings = {
          ...parsed,
          paymentSettings: {
            ...parsed.paymentSettings,
            onlinePaymentEnabled: false, // Force disabled
          },
        };
        setSettings(updatedSettings);
        localStorage.setItem("salonSettings", JSON.stringify(updatedSettings));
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

    // Payment settings helpers - ONLINE PERMANENTLY DISABLED
    getPaymentSettings: () =>
      settings?.paymentSettings || {
        cashPaymentEnabled: true,
        onlinePaymentEnabled: false,
        advancePaymentPercentage: 30,
      },
    isCashPaymentEnabled: () =>
      settings?.paymentSettings?.cashPaymentEnabled ?? true,
    isOnlinePaymentEnabled: () => false, // PERMANENTLY DISABLED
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
