/**
 * Frontend UI Color Management
 * ================================
 * This file manages colors for the entire frontend UI components
 * (Header, Footer, Navigation, Landing Page, etc.)
 *
 * NOTE: Dashboard colors are managed separately in theme.js
 * Changes here will NOT affect user, staff, manager, or admin dashboards
 *
 * 🎨 HOW TO USE THIS FILE:
 * ========================
 * 1. Change any color value below
 * 2. The change will automatically apply to ALL components using that color
 * 3. No need to edit individual files - all changes are global
 *
 * 📝 EXAMPLE:
 * -----------
 * Change PRIMARY_ACCENT from "#C59D5F" to "#E74C3C" (RED)
 * Result: ALL buttons, links, icons, badges, and accents become RED instantly!
 *
 * ⚠️ IMPORTANT IMPACTS:
 * --------------------
 * PRIMARY_ACCENT: Changes button colors, link hover colors, icon colors, focus states, badges
 * PRIMARY_ACCENT_DARK: Changes button hover and press effects
 * PRIMARY_ACCENT_LIGHT: Changes background accents and disabled states
 * FOOTER_BG: Changes the entire footer background
 * HEADER_BG: Changes the entire header background
 *
 * 🔒 PROTECTED:
 * Theme.js (Dashboard colors) remains completely separate and untouched
 */

export const FRONTEND_COLORS = {
  // ===== PRIMARY ACCENT COLORS =====
  // ⚠️ IMPORTANT: Changing PRIMARY_ACCENT will affect:
  //    ✓ All button colors (Header buttons, CTA buttons, form submit buttons)
  //    ✓ Link hover colors throughout the entire frontend
  //    ✓ Navigation underlines and active states
  //    ✓ Form input focus states (border color, box shadow)
  //    ✓ Icon colors and backgrounds
  //    ✓ Section accent colors and badges
  //    ✓ Card borders and hover effects
  // Example: Change "#C59D5F" to "#E74C3C" to make all buttons RED across the entire site
  PRIMARY_ACCENT: "#C59D5F", // Golden accent - used for buttons, hover effects, links, icons
  PRIMARY_ACCENT_DARK: "#A8834A", // Darker golden for hover states and button press effects
  PRIMARY_ACCENT_LIGHT: "#D9B88D", // Lighter golden for backgrounds, light accents, disabled states

  // ===== HEADER COLORS =====
  // 💡 Changing these affects: Logo background, Header buttons, Navigation items
  HEADER_BG: "rgba(255, 255, 255, 0.8)", // White with slight transparency
  HEADER_BORDER: "#E5E7EB", // Light gray border
  HEADER_TEXT: "#222222", // Dark text for header
  HEADER_LOGO_BG: "#C59D5F", // Golden background for logo
  HEADER_BUTTON: "#C59D5F", // Header button color
  HEADER_BUTTON_HOVER: "#B68A49", // Button hover state

  // ===== FOOTER COLORS =====
  // 💡 Changing these affects: Footer background, Footer text, Footer links, Footer accent elements
  FOOTER_BG: "#000000", // Black background
  FOOTER_TEXT: "#FFFFFF", // White text
  FOOTER_TEXT_SECONDARY: "#999999", // Gray secondary text
  FOOTER_ACCENT: "#C59D5F", // Golden accent in footer

  // ===== NAVIGATION COLORS =====
  // 💡 Changing these affects: Navigation links, Active nav items, Nav underlines, Dropdown text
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
  // 💡 Changing these affects: Badges, Dropdowns, Modals, and specific UI components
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
// Changing PRIMARY colors above will automatically update these gradients
export const GRADIENTS = {
  PRIMARY_GRADIENT: `linear-gradient(135deg, ${FRONTEND_COLORS.PRIMARY_ACCENT} 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT_DARK} 100%)`,
  ACCENT_GRADIENT: `linear-gradient(180deg, ${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT} 0%, ${FRONTEND_COLORS.PRIMARY_ACCENT} 100%)`,
};
