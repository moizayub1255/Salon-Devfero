export const FRONTEND_COLORS = {
  PRIMARY_ACCENT: "#B68A49", // Golden accent - used for buttons, hover effects, links, icons
  PRIMARY_ACCENT_DARK: "#A8834A", // Darker golden for hover states and button press effects
  PRIMARY_ACCENT_LIGHT: "#E8D4B8", // Lighter golden for backgrounds, light accents, disabled states
  PRIMARY_ACCENT_LIGHT_BG: "#F7E9E3", // Light golden background for cards, sections, badges

  // ===== HEADER COLORS =====
  HEADER_BG: "rgba(255, 255, 255, 0.8)", // White with slight transparency
  HEADER_BORDER: "#E5E7EB", // Light gray border
  HEADER_TEXT: "#222222", // Dark text for header
  HEADER_LOGO_BG: "#C59D5F", // Golden background for logo
  HEADER_BUTTON: "#C59D5F", // Header button color
  HEADER_BUTTON_HOVER: "#B68A49", // Button hover state

  // ===== FOOTER COLORS =====
  FOOTER_BG: "#000000", // Black background
  FOOTER_TEXT: "#FFFFFF", // White text
  FOOTER_TEXT_SECONDARY: "#999999", // Gray secondary text
  FOOTER_ACCENT: "#C59D5F", // Golden accent in footer

  // ===== NAVIGATION COLORS =====
  NAV_TEXT: "#333333", // Navigation text
  NAV_HOVER: "#C59D5F", // Navigation hover color
  NAV_ACTIVE: "#C59D5F", // Active navigation item
  NAV_ACTIVE_UNDERLINE: "#C59D5F", // Underline for active nav items

  // ===== GENERAL UI COLORS =====
  WHITE: "#FFFFFF",
  BLACK: "#000000",
  GRAY_50: "#F9FAFB",
  GRAY_100: "#F3F4F6",
  GRAY_200: "#E5E7EB",
  GRAY_300: "#D1D5DB",
  GRAY_400: "#9CA3AF",
  GRAY_500: "#6B7280",
  GRAY_600: "#4B5563",
  GRAY_700: "#374151",
  GRAY_800: "#1F2937",
  GRAY_900: "#111827",

  // ===== SEMANTIC COLORS =====
  SUCCESS: "#22C55E", // Green for success states
  WARNING: "#F59E0B", // Amber for warnings
  ERROR: "#EF4444", // Red for errors
  INFO: "#3B82F6", // Blue for info

  // ===== BORDER COLORS =====
  BORDER_LIGHT: "#E5E7EB",
  BORDER_DEFAULT: "#D1D5DB",
  BORDER_DARK: "#9CA3AF",

  // ===== SHADOW COLORS =====
  SHADOW_SM: "rgba(0, 0, 0, 0.05)",
  SHADOW_MD: "rgba(0, 0, 0, 0.1)",
  SHADOW_LG: "rgba(0, 0, 0, 0.15)",
  SHADOW_XL: "rgba(0, 0, 0, 0.2)",

  // ===== OVERLAY COLORS =====
  OVERLAY_LIGHT: "rgba(0, 0, 0, 0.04)",
  OVERLAY_MEDIUM: "rgba(0, 0, 0, 0.1)",
  OVERLAY_DARK: "rgba(0, 0, 0, 0.5)",

  // ===== COMPONENT SPECIFIC =====
  BADGE_BG: "#C59D5F",
  BADGE_TEXT: "#FFFFFF",
  DROPDOWN_BG: "#FFFFFF",
  DROPDOWN_SHADOW: "rgba(0, 0, 0, 0.15)",
  MODAL_OVERLAY: "rgba(0, 0, 0, 0.5)",
  MODAL_BG: "#FFFFFF",
};

// Export as individual constants for convenience
export const COLORS = FRONTEND_COLORS;

// 🎨 GRADIENT COMBINATIONS
export const GRADIENTS = {
  PRIMARY_GRADIENT: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK} 100%)`,
  ACCENT_GRADIENT: `linear-gradient(180deg, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT} 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT} 100%)`,
};
