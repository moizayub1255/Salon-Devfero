import React, { useEffect, useState } from "react";

const Avatar = ({
  user,
  size = "md",
  className = "",
  onClick,
  showTooltip = false,
  square = false,
  // default accent now uses the site's brand red
  accent = "var(--brand)",
}) => {
  if (!user) return null;

  // Size mapping for classes
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-md",
    xl: "w-16 h-16 text-lg",
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;

  const roundedClass = square ? "rounded-md" : "rounded-full";

  // Get first letter of name
  const getInitial = (name) => {
    if (!name) return "?";
    return name.charAt(0).toUpperCase();
  };

  const initial = getInitial(user.name || user.firstName || "");

  // Manage image loading state so we don't flash the initial while an image is loading
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    // Reset states when profileImage changes
    setImgLoaded(false);
    setImgError(false);
  }, [user.profileImage]);

  const handleLoad = () => setImgLoaded(true);
  const handleError = () => setImgError(true);

  const showImage = Boolean(user.profileImage) && !imgError;
  // Normalize profileImage path: if it's a simple filename, ensure it points to public root
  const resolvedImage = (() => {
    const p = user.profileImage || "";
    if (!p) return null;
    const isAbsolute = /^https?:\/\//i.test(p) || p.startsWith("/");
    return isAbsolute ? p : `/${p}`;
  })();

  return (
    <div className="relative group">
      {showImage ? (
        // If an image URL exists, render it but hide it until loaded to avoid flashing the initial.
        <>
          {!imgLoaded && (
            // Skeleton / placeholder while image loads
            <div
              className={`${sizeClass} ${roundedClass} bg-gray-200 flex items-center justify-center border-2 ${className}`}
              style={{ overflow: "hidden", borderColor: accent }}
            />
          )}
          <img
            src={resolvedImage}
            alt={user.name || "User avatar"}
            className={`${sizeClass} ${roundedClass} object-cover border-2 ${className}`}
            onClick={onClick}
            onLoad={handleLoad}
            onError={handleError}
            style={{
              cursor: onClick ? "pointer" : "default",
              display: imgLoaded ? "block" : "none",
              borderColor: accent,
            }}
          />
        </>
      ) : (
        // Display first-letter fallback avatar
        <div
          className={`${sizeClass} ${roundedClass} text-white font-bold flex items-center justify-center border-2 ${className}`}
          onClick={onClick}
          style={{
            cursor: onClick ? "pointer" : "default",
            // use the accent (CSS var) as background; gradient not necessary
            background: `${accent}`,
            borderColor: accent,
          }}
        >
          {initial}
        </div>
      )}

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {user.name || "User"}
        </div>
      )}
    </div>
  );
};

export default Avatar;
