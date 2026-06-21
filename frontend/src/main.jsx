import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// Ensure admin dashboard styles (background, variables) are available across admin pages
import "./components/admin/admin-dashboard.css";
import App from "./App.jsx";
import { ToastProvider } from "./components/Toast";
import { SettingsProvider } from "./context/SettingsContext";
import { THEME } from "./config/theme";
import { GoogleOAuthProvider } from "@react-oauth/google";

// Inject theme colors into CSS variables - theme.js is now the single source of truth
const injectThemeVariables = () => {
  const root = document.documentElement;

  // Inject all colors from theme.js to CSS variables for user/admin consistency
  // Admin backgrounds
  root.style.setProperty("--bg", THEME.ADMIN_TAB_BG, "important");
  root.style.setProperty("--card", THEME.ADMIN_TAB_BG, "important");

  // Theme primary colors for user dashboard CSS vars
  root.style.setProperty("--theme-primary", THEME.PRIMARY, "important");
  root.style.setProperty(
    "--theme-primary-dark",
    THEME.PRIMARY_DARK,
    "important",
  );
  root.style.setProperty(
    "--theme-primary-light",
    THEME.PRIMARY_LIGHT || THEME.PRIMARY_LIGHT,
    "important",
  );

  // Other colors
  root.style.setProperty("--secondary", THEME.SECONDARY, "important");
  root.style.setProperty(
    "--button-color",
    THEME.ADMIN_BUTTON_COLOR,
    "important",
  );
  root.style.setProperty("--gradient-start", THEME.PRIMARY, "important");
  root.style.setProperty("--gradient-end", THEME.PRIMARY_DARK, "important");
};

// Inject on initial load
injectThemeVariables();

// Also inject after React mounts to ensure DOM is ready
setTimeout(injectThemeVariables, 0);

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId || "your_google_client_id"}>
      <SettingsProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </SettingsProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
);
