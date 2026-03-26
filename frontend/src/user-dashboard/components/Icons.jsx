import React from "react";

const iconSizeClasses = {
  xs: "w-4 h-4",
  sm: "w-5 h-5",
  md: "w-6 h-6",
  lg: "w-7 h-7",
  xl: "w-8 h-8",
  "2xl": "w-10 h-10",
  "3xl": "w-12 h-12",
};

export const BarChart3Icon = ({
  className = "w-6 h-6",
  size = "md",
  ...props
}) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
    />
  </svg>
);

export const UserIcon = ({ className = "w-6 h-6", size = "md", ...props }) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.93 17.93 0 0112 21.75a17.93 17.93 0 01-2.499-.618z"
    />
  </svg>
);

export const CalendarIcon = ({
  className = "w-6 h-6",
  size = "md",
  ...props
}) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6.75 3v2.25M17.25 3v2.25m-10.5 9h12a2.25 2.25 0 002.25 2.25M6.75 21H3m3 3h10.5a2.25 2.25 0 002.25-2.25V9m-19.5 9V7.5A2.25 2.25 0 016.75 5.25h10.5A2.25 2.25 0 0121 7.5v10.5a2.25 2.25 0 01-2.25 2.25H9.75"
    />
  </svg>
);

export const UsersIcon = ({ className = "w-6 h-6", size = "md", ...props }) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v-.003a9.359 9.359 0 013.214-3.141M8.31 12c1.468.642 2.448 2.262 2.448 4.128v2.999a4.125 4.125 0 01-4.125 4.125H3a4.125 4.125 0 01-4.125-4.125v-2.998c0-1.867.98-3.487 2.449-4.129M15 19.128L11.172 15.3a4.125 4.125 0 01-1.172-4.627 4.124 4.124 0 014.625-1.172L15 8.872m3.172 6.428a4.125 4.125 0 01-1.172 4.627L15 19.128"
    />
  </svg>
);

export const LayersIcon = ({
  className = "w-6 h-6",
  size = "md",
  ...props
}) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M7.5 8.25h9m-9 3H12m-9.75 1.51a14.406 14.406 0 009.75 9.751M7.5 19.75V8.25m-3 4.5h12m-9.75-3.75a14.406 14.406 0 009.75-9.75M7.5 16.5v1.5m-3-4.5h12M12 15a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"
    />
  </svg>
);

export const LogOutIcon = ({
  className = "w-6 h-6",
  size = "md",
  ...props
}) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
    />
  </svg>
);

export const HandIcon = ({ className = "w-6 h-6", size = "md", ...props }) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

export const TrendingUpIcon = ({
  className = "w-6 h-6",
  size = "md",
  ...props
}) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 7.75a1.227 1.227 0 110-2.456A1.227 1.227 0 0112 7.75zm5.856-2.256a1.227 1.227 0 11-2.456 0 1.227 1.227 0 012.456 0zm-1.505 5.772l.856.852M4 15.25l.856 1.442M12 15.75l.856-1.442M9.5 18.75l.856-1.442M15.75 18.75l.856-1.442M7.75 16.25L9.5 15.75"
    />
  </svg>
);

export const StarIcon = ({ className = "w-6 h-6", size = "md", ...props }) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
    />
  </svg>
);

export const FolderIcon = ({
  className = "w-6 h-6",
  size = "md",
  ...props
}) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 19.75v-9.5A2.25 2.25 0 015.25 8h13.5A2.25 2.25 0 0121 10.25v9.5A2.25 2.25 0 0118.75 22H5.25A2.25 2.25 0 013 19.75zM3 5.25A2.25 2.25 0 015.25 3h5.522c.543 0 1.068.19 1.496.538l2.615 2.658A2.25 2.25 0 0118.75 7.5h-6.523A2.25 2.25 0 019.75 5.25H5.25zM12 15.75a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm3-3a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"
    />
  </svg>
);

export const PlusIcon = ({ className = "w-6 h-6", size = "md", ...props }) => (
  <svg
    className={`${iconSizeClasses[size] || className} ${props.className || ""}`}
    fill="none"
    {...props}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 4.5v15m7.5-7.5h-15"
    />
  </svg>
);
