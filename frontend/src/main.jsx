import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// Ensure admin dashboard styles (background, variables) are available across admin pages
import "./components/admin/admin-dashboard.css";
import App from "./App.jsx";
import { ToastProvider } from "./components/Toast";
import { SettingsProvider } from "./context/SettingsContext";
import { THEME } from "./config/theme";

// Inject theme colors into CSS variables - theme.js is now the single source of truth
const injectThemeVariables = () => {
  const root = document.documentElement;

  // Inject all colors from theme.js to CSS variables
  // Admin backgrounds - both --bg and --card use ADMIN_TAB_BG
  root.style.setProperty("--bg", THEME.ADMIN_TAB_BG, "important");
  root.style.setProperty("--card", THEME.ADMIN_TAB_BG, "important");

  // Colors for buttons and highlights
  root.style.setProperty("--secondary", THEME.SECONDARY, "important");
  root.style.setProperty(
    "--button-color",
    THEME.ADMIN_BUTTON_COLOR,
    "important",
  );

  // Gradient variables for buttons
  root.style.setProperty("--gradient-start", THEME.PRIMARY, "important");
  root.style.setProperty("--gradient-end", THEME.PRIMARY_DARK, "important");
};

// Inject on initial load
injectThemeVariables();

// Also inject after React mounts to ensure DOM is ready
setTimeout(injectThemeVariables, 0);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SettingsProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </SettingsProvider>
  </StrictMode>,
);
