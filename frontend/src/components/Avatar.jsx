import React, { useEffect, useState } from "react";
import { THEME } from "../config/theme";

const Avatar = ({
  user,
  src,
  alt,
  size = "md",
  className = "",
  onClick,
  showTooltip = false,
  square = false,
  // default accent uses theme secondary color
  accent = null,
}) => {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-md",
    xl: "w-16 h-16 text-lg",
  };

  // Use THEME secondary color as default accent if not provided
  const accentColor = accent || THEME.SECONDARY;

  let sizeClass = "";
  let sizeStyle = {};
  if (typeof size === "number") {
    const px = size;
    sizeStyle = {
      width: px,
      height: px,
      fontSize: Math.max(10, Math.floor(px / 2.8)),
    };
  } else {
    sizeClass = sizeClasses[size] || sizeClasses.md;
  }

  const roundedClass = square ? "rounded-md" : "rounded-full";

  const getInitial = (name) => {
    if (!name) return "?";
    return name.charAt(0).toUpperCase();
  };

  const initial = getInitial(
    (user && (user.name || user.firstName)) || alt || "",
  );

  const [refreshKey, setRefreshKey] = useState(0);

  const [currentSrc, setCurrentSrc] = useState(() => {
    const p = src || (user && user.profileImage) || "/default-avatar.svg";
    if (!p) return "/default-avatar.svg";
    const isAbsolute = /^https?:\/\//i.test(p) || p.startsWith("/");
    const baseUrl = isAbsolute ? p : `/${p}`;
    return `${baseUrl}?v=${refreshKey}`;
  });
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Reset image states when src or user profile changes
  useEffect(() => {
    const p = src || (user && user.profileImage) || "/default-avatar.svg";
    const isAbsolute = /^https?:\/\//i.test(p) || p.startsWith("/");
    const baseUrl = isAbsolute ? p : `/${p}`;
    setCurrentSrc(`${baseUrl}?v=${refreshKey}`);
    setImgLoaded(false);
    setImgError(false);
  }, [src, user && user.profileImage, refreshKey]);

  // Listen for user change events to refresh avatar
  useEffect(() => {
    const handleUserChanged = () => {
      setImgLoaded(false);
      setImgError(false);
      setRefreshKey((prev) => prev + 1);
    };

    window.addEventListener("userChanged", handleUserChanged);
    return () => window.removeEventListener("userChanged", handleUserChanged);
  }, []);

  const handleLoad = () => setImgLoaded(true);
  const handleError = () => {
    // On error, fall back to default avatar
    setCurrentSrc(`/default-avatar.svg?v=${refreshKey}`);
    setImgError(false); // Reset error since we're using default
    setImgLoaded(false);
  };

  const showImage = Boolean(currentSrc);

  const commonClass = `${roundedClass} ${className}`.trim();

  return (
    <div className="relative group">
      {showImage ? (
        <>
          {!imgLoaded && (
            <div
              className={`${sizeClass} bg-gray-200 flex items-center justify-center border-2 ${commonClass}`}
              style={{
                overflow: "hidden",
                borderColor: accentColor,
                ...sizeStyle,
              }}
            />
          )}
          <img
            src={currentSrc}
            alt={alt || (user && (user.name || "User avatar"))}
            className={`${sizeClass} object-cover border-2 ${commonClass} elev-1`}
            onClick={onClick}
            onLoad={handleLoad}
            onError={handleError}
            loading="eager"
            style={{
              cursor: onClick ? "pointer" : "default",
              display: imgLoaded ? "block" : "none",
              borderColor: accentColor,
              ...sizeStyle,
            }}
          />
        </>
      ) : (
        <div
          className={`${sizeClass} text-white font-bold flex items-center justify-center border-2 ${commonClass}`}
          onClick={onClick}
          style={{
            cursor: onClick ? "pointer" : "default",
            background: accentColor,
            borderColor: accentColor,
            ...sizeStyle,
          }}
        >
          {initial}
        </div>
      )}

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {user && user.name ? user.name : alt}
        </div>
      )}
    </div>
  );
};

export default Avatar;
