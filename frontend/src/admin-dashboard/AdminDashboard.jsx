// Compatibility shim: some imports reference `admin-dashboard` (correct spelling)
// while the codebase currently lives under `admin-dashoard` (typo). This file
// re-exports the component so both paths work and resolves the "does not
// provide an export named 'default'" runtime error.
export { default } from "../admin-dashoard/AdminDashboard";
