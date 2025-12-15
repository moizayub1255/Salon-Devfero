// Centralized staff color mapping and helper
const staffColors = {
  Alice: "#ef4444",
  Bob: "#3b82f6",
  Carol: "#f59e0b",
  Daniel: "#10b981",
  Emma: "#8b5cf6",
};

export function getStaffColor(name) {
  if (!name) return "#374151";
  if (staffColors[name]) return staffColors[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const c = (hash & 0x00ffffff).toString(16).toUpperCase();
  return `#${"00000".substring(0, 6 - c.length) + c}`;
}

export default staffColors;
