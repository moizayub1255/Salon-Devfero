import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// Ensure admin dashboard styles (background, variables) are available across admin pages
import "./components/admin/admin-dashboard.css";
import App from "./App.jsx";
import { ToastProvider } from "./components/Toast";
import { SettingsProvider } from "./context/SettingsContext";
import { THEME } from "./config/theme";

// Inject theme colors into CSS variables - this makes theme.js the single source of truth
const injectThemeVariables = () => {
  const root = document.documentElement;
  root.style.setProperty("--primary", THEME.PRIMARY);
  root.style.setProperty("--primary-dark", THEME.PRIMARY_DARK);
  root.style.setProperty("--primary-light", THEME.PRIMARY_LIGHT);
  root.style.setProperty("--secondary", THEME.SECONDARY);
  root.style.setProperty("--secondary-light", THEME.SECONDARY_LIGHT);
  root.style.setProperty("--bg-primary", THEME.BG_PRIMARY);
  root.style.setProperty("--bg-light", THEME.BG_LIGHT);
  root.style.setProperty("--text-primary", THEME.TEXT_PRIMARY);
  root.style.setProperty("--text-secondary", THEME.TEXT_SECONDARY);
  root.style.setProperty("--text-white", THEME.TEXT_WHITE);
  root.style.setProperty("--text-muted", THEME.TEXT_MUTED);
  root.style.setProperty("--border-light", THEME.BORDER_LIGHT);
  root.style.setProperty("--border-primary", THEME.BORDER_PRIMARY);
  root.style.setProperty("--success", THEME.SUCCESS);
  root.style.setProperty("--warning", THEME.WARNING);
  root.style.setProperty("--danger", THEME.DANGER);
};

injectThemeVariables();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SettingsProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </SettingsProvider>
  </StrictMode>,
);
