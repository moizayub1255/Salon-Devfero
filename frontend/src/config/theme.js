export const THEME = {
  // Primary Colors
  PRIMARY: "#C59D5F", // Gold/Bronze accent color
  PRIMARY_DARK: "#B88D4F", // Darker shade for hover states
  PRIMARY_LIGHT: "#D4AE72", // Lighter shade for backgrounds

  // Secondary Colors
  SECONDARY: "#D43365", // Pink/Magenta accent
  SECONDARY_LIGHT: "#E993AE", // Light pink

  // Backgrounds
  BG_PRIMARY: "#FFFFFF", // Main background (white)
  BG_LIGHT: "#F7E9E3", // Light warm beige
  BG_GRADIENT_START: "#F7E9E3", // Gradient start
  BG_GRADIENT_END: "#FFFFFF", // Gradient end

  // Text Colors
  TEXT_PRIMARY: "#111827", // Dark gray text
  TEXT_SECONDARY: "#3D3D3D", // Medium gray text
  TEXT_WHITE: "#FFFFFF", // White text
  TEXT_MUTED: "#6B7280", // Muted gray text

  // Border Colors
  BORDER_LIGHT: "#E5E7EB", // Light border
  BORDER_PRIMARY: "#C59D5F", // Gold border

  // Status Colors
  SUCCESS: "#22C55E", // Green
  SUCCESS_LIGHT: "#DCFCE7", // Light green background
  SUCCESS_TEXT: "#166534", // Dark green text

  WARNING: "#F59E0B", // Amber
  WARNING_LIGHT: "#FEF3C7", // Light amber background
  WARNING_TEXT: "#92400E", // Dark amber text

  DANGER: "#EF4444", // Red
  DANGER_LIGHT: "#FEE2E2", // Light red background
  DANGER_TEXT: "#7F1D1D", // Dark red text

  PENDING: "#F97316", // Orange
  PENDING_LIGHT: "#FFF7ED", // Light orange background
  PENDING_TEXT: "#713F12", // Dark orange text

  NEUTRAL: "#F3F4F6", // Neutral gray
  NEUTRAL_TEXT: "#374151", // Neutral gray text

  // Admin/Dark Mode Colors
  ADMIN_BG: "#0a0a0a", // Admin background
  ADMIN_CARD: "#FFFFFF", // Admin card background
  ADMIN_INK: "#111827", // Admin text color

  // Chart Colors - defined as static values, see getChartColors() function below
  CHART_BORDER: "#FFFFFF",
  CHART_HOVER_BORDER: "#000000",
  CHART_TEXT: "#1F2937",

  // Shadows
  SHADOW_SUBTLE: "0 6px 16px rgba(0, 0, 0, 0.08)",
  SHADOW_REGULAR: "0 10px 30px rgba(0, 0, 0, 0.12)",
  SHADOW_STRONG: "0 16px 48px rgba(0, 0, 0, 0.18)",
};

// Export individual colors for convenience
export const COLORS = THEME;

// CSS Variables for use in CSS/Tailwind
export const getCSSVariables = () => {
  return {
    "--primary": THEME.PRIMARY,
    "--primary-dark": THEME.PRIMARY_DARK,
    "--primary-light": THEME.PRIMARY_LIGHT,
    "--secondary": THEME.SECONDARY,
    "--secondary-light": THEME.SECONDARY_LIGHT,
    "--bg-primary": THEME.BG_PRIMARY,
    "--bg-light": THEME.BG_LIGHT,
    "--text-primary": THEME.TEXT_PRIMARY,
    "--text-secondary": THEME.TEXT_SECONDARY,
    "--text-white": THEME.TEXT_WHITE,
    "--text-muted": THEME.TEXT_MUTED,
    "--border-light": THEME.BORDER_LIGHT,
    "--border-primary": THEME.BORDER_PRIMARY,
    "--success": THEME.SUCCESS,
    "--warning": THEME.WARNING,
    "--danger": THEME.DANGER,
  };
};

// Get chart colors dynamically - uses THEME colors
export const getChartColors = () => [
  THEME.SECONDARY, // Primary chart color (#E91E63)
  THEME.SECONDARY_LIGHT, // Secondary chart color (#E993AE)
  THEME.PRIMARY_LIGHT, // Tertiary chart color (#D4AE72)
];
