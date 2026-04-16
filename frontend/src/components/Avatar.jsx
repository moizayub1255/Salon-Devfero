import React, { useEffect, useState } from "react";
import { THEME } from "../config/theme";

const avatarImageCache = new Map();

const preloadAvatarImage = (src) => {
  if (!src) {
    return Promise.reject(new Error("Missing avatar src"));
  }

  const cached = avatarImageCache.get(src);
  if (cached) {
    return cached.promise;
  }

  let resolveFn;
  let rejectFn;
  const promise = new Promise((resolve, reject) => {
    resolveFn = resolve;
    rejectFn = reject;
  });

  const img = new Image();
  img.onload = () => {
    avatarImageCache.set(src, { status: "loaded", promise });
    resolveFn(src);
  };
  img.onerror = () => {
    avatarImageCache.set(src, { status: "error", promise });
    rejectFn(new Error(`Failed to load avatar image: ${src}`));
  };
  img.src = src;

  avatarImageCache.set(src, { status: "pending", promise });
  return promise;
};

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
  const [hasTriedApiFallback, setHasTriedApiFallback] = useState(false);
  const apiBase = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

  const isAbsoluteUrl = (value) =>
    typeof value === "string" &&
    (/^https?:\/\//i.test(value) || value.startsWith("//"));

  const isRelativeUrl = (value) =>
    typeof value === "string" &&
    !value.startsWith("data:") &&
    !isAbsoluteUrl(value);

  const buildImageSrc = (value, useApiBase = false) => {
    if (!value || typeof value !== "string") {
      return `/default-avatar.svg?v=${refreshKey}`;
    }

    if (value.startsWith("data:")) {
      return value;
    }

    if (value.startsWith("//")) {
      return `${window.location.protocol}${value}`;
    }

    if (/^https?:\/\//i.test(value)) {
      try {
        const url = new URL(value);
        url.searchParams.set("v", refreshKey);
        return url.toString();
      } catch {
        return `${value}?v=${refreshKey}`;
      }
    }

    const normalizedPath = value.startsWith("/") ? value : `/${value}`;
    if (apiBase) {
      const trimmedApi = apiBase.replace(/\/$/, "");
      return `${trimmedApi}${normalizedPath}?v=${refreshKey}`;
    }

    try {
      const url = new URL(normalizedPath, window.location.origin);
      url.searchParams.set("v", refreshKey);
      return url.toString();
    } catch {
      return `${normalizedPath}?v=${refreshKey}`;
    }
  };

  // Ensure we only consider non-empty strings as valid image sources
  const actualProfileImage = src || (user && user.profileImage);
  const hasValidImage =
    actualProfileImage &&
    typeof actualProfileImage === "string" &&
    actualProfileImage.trim() !== "";
  const [rawSrc, setRawSrc] = useState(() =>
    hasValidImage ? actualProfileImage : null,
  );
  const [currentSrc, setCurrentSrc] = useState(() =>
    hasValidImage ? buildImageSrc(actualProfileImage) : null,
  );
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Reset image states when src or user profile changes
  useEffect(() => {
    const p = src || (user && user.profileImage);
    const hasValidImage = p && typeof p === "string" && p.trim() !== "";
    setRawSrc(hasValidImage ? p : null);
    const nextSrc = hasValidImage ? buildImageSrc(p) : null;
    setCurrentSrc(nextSrc);
    setHasTriedApiFallback(false);

    const cacheEntry = nextSrc ? avatarImageCache.get(nextSrc) : null;
    if (nextSrc && cacheEntry?.status === "loaded") {
      setImgLoaded(true);
      setImgError(false);
    } else if (nextSrc) {
      setImgLoaded(false);
      setImgError(false);
      preloadAvatarImage(nextSrc).catch(() => {
        setImgError(true);
      });
    } else {
      // No image source, so no need to load anything
      setImgLoaded(false);
      setImgError(false);
    }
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
    if (
      !hasTriedApiFallback &&
      apiBase &&
      isRelativeUrl(rawSrc) &&
      rawSrc !== null
    ) {
      setHasTriedApiFallback(true);
      setCurrentSrc(buildImageSrc(rawSrc, true));
      setImgLoaded(false);
      setImgError(true);
      return;
    }

    // On error, just set error flag - the component will show initials instead
    setImgError(true);
    setImgLoaded(false);
  };

  const showImage = Boolean(currentSrc) && !imgError;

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
            loading="lazy"
            decoding="async"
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
