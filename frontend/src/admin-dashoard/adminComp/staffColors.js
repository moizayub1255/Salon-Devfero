const darkColors = [
  "#f97316", // Orange
  "#3b82f6", // Blue
  "#22c55e", // Green
  "#a855f7", // Purple
  "#ef4444", // Red
  "#06b6d4", // Cyan
  "#eab308", // Yellow
  "#ffd6e0", // Pink
  // "#10b981", // Emerald
  "#6366f1", // Indigo
  "#f43f5e", // Rose
  "#0ea5e9", // Sky blue
  "#84cc16", // Lime
  "#d946ef", // Magenta
  "#14b8a6", // Teal
  "#fb923c", // Light orange
  "#4f46e5", // Deep indigo
  // "#65a30d", // Olive green
  "#c026d3", // Strong purple
  "#0284c7", // Ocean blue
];

// Cache for consistent staff-to-color mapping
const staffColorCache = {};

export function getStaffColor(name) {
  if (!name) return "#374151";

  // Check if already assigned
  if (staffColorCache[name]) {
    return staffColorCache[name];
  }

  // Generate hash from name to get consistent color
  let hash = 0;
  const nameStr = String(name).toLowerCase();
  for (let i = 0; i < nameStr.length; i++) {
    hash = nameStr.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Use modulo to pick from dark colors - improved distribution
  const colorIndex = Math.abs(hash) % darkColors.length;
  const assignedColor = darkColors[colorIndex];

  // Cache for future calls
  staffColorCache[name] = assignedColor;

  return assignedColor;
}

export default darkColors;
