import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// Ensure admin dashboard styles (background, variables) are available across admin pages
import "./components/admin/admin-dashboard.css";
import App from "./App.jsx";
import { ToastProvider } from "./components/Toast";
import { SettingsProvider } from "./context/SettingsContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SettingsProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </SettingsProvider>
  </StrictMode>
);
