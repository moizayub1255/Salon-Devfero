const darkColors = [
  "#7c2d12", // Dark orange-brown
  "#1e1b4b", // Dark indigo
  "#1e3a8a", // Dark blue
  "#1e40af", // Deep blue
  //"#2d3436", // Charcoal
  //"#234e52", // Dark teal
  "#42275a", // Deep purple
  "#2c1810", // Dark brown
  //"#3f2c2c", // Deep red-brown
  "#1b4332", // Dark forest green
  "#2a4e4d", // Dark cyan
  "#3d405b", // Dark slate
  "#4a1a2a", // Deep maroon
  "#1f2937", // Very dark gray
  "#2d5a3d", // Dark green
  "#4a3728", // Dark tan
  "#5c2e2e", // Dark burgundy
  "#2b4c7e", // Navy blue
  "#3d2f4e", // Dark purple-gray
  "#1a3a3a", // Dark teal-gray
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
