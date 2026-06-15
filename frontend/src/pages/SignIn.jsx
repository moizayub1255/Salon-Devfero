import React, { useEffect, useState } from "react";
import { SignIn as SocialSignIn, useClerk, useUser } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import Layout from "../components/Layout";
import { clearLogoutFlag, isLogoutFlagged } from "../utils/auth";
import { FRONTEND_COLORS } from "../config/frontendColors";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SignIn = () => {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const toast = useToast();
  const [mode, setMode] = useState("db");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const getRedirectPath = (role) => {
    if (!role) return "/user-dashboard";
    const lower = role.toLowerCase();
    if (lower === "admin") return "/admin";
    if (lower === "staff") return "/worker-dashboard";
    if (lower === "manager") return "/manager-dashboard";
    return "/user-dashboard";
  };

  const saveLocalUser = (userInfo, token, successMessage) => {
    clearLogoutFlag();

    const userObj = {
      _id: userInfo._id,
      id: userInfo._id,
      clerkId: userInfo.clerkId,
      name: userInfo.name,
      email: userInfo.email,
      profileImage: userInfo.profileImage,
      staffId: userInfo.staffId || null,
      role: userInfo.role,
      token,
    };

    localStorage.setItem("user", JSON.stringify(userObj));
    try {
      window.dispatchEvent(new Event("userChanged"));
    } catch (e) {
      console.warn("Could not dispatch userChanged event", e);
    }

    toast.push(successMessage, "success");
    setTimeout(() => {
      navigate(getRedirectPath(userInfo.role));
    }, 500);
  };

  const handleDbSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.push("Email and password are required", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        toast.push(data.message || "Invalid email or password", "error");
        setLoading(false);
        return;
      }

      saveLocalUser(data.user, data.token, "Signed in successfully!");
    } catch (error) {
      toast.push(error.message || "Sign in failed", "error");
      setLoading(false);
    }
  };

  const syncSocialUserToDatabase = async (socialUser) => {
    try {
      const response = await fetch(`${API_BASE}/auth/clerk-signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clerkId: socialUser.id,
          email:
            socialUser.primaryEmailAddress?.emailAddress ||
            socialUser.emailAddresses?.[0]?.emailAddress,
          name:
            `${socialUser.firstName || ""} ${socialUser.lastName || ""}`.trim() ||
            socialUser.username ||
            "User",
          profileImage: socialUser.imageUrl,
        }),
      });

      const data = await response.json();
      if (data.success && data.user) {
        saveLocalUser(
          data.user,
          data.token,
          "Signed in successfully via social login!",
        );
      } else {
        toast.push(
          data.message || "Failed to sign in via social login",
          "error",
        );
      }
    } catch (error) {
      toast.push(error.message || "Social login failed", "error");
    }
  };

  useEffect(() => {
    const handleClerkSession = async () => {
      if (!isLoaded) {
        return;
      }

      if (isLogoutFlagged()) {
        if (isSignedIn && user) {
          try {
            await signOut({ redirectUrl: "/signin" });
          } catch (error) {
            console.error("Failed to sign out Clerk after logout flag", error);
            window.location.href = "/signin";
          }
        }
        clearLogoutFlag();
        return;
      }

      if (isSignedIn && user) {
        syncSocialUserToDatabase(user);
      }
    };

    handleClerkSession();
  }, [isLoaded, isSignedIn, user, signOut]);

  return (
    <Layout>
      <div
        className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
        style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}
      >
        <div
          className="w-full max-w-2xl rounded-3xl p-8 shadow-2xl"
          style={{
            backgroundColor: FRONTEND_COLORS.WHITE,
            border: `1px solid ${FRONTEND_COLORS.BORDER_LIGHT}`,
          }}
        >
          <div className="mb-8 text-center">
            <h1
              className="text-4xl font-bold mb-2"
              style={{ color: FRONTEND_COLORS.GRAY_900 }}
            >
              Welcome back
            </h1>
            <p className="text-sm" style={{ color: FRONTEND_COLORS.GRAY_500 }}>
              Sign in to access your beauty service bookings
            </p>
          </div>

          <div className="mb-8 flex items-center justify-center gap-3">
            {[
              { id: "db", label: "Email & Password" },
              { id: "social", label: "Social Login" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setMode(option.id)}
                style={{
                  backgroundColor:
                    mode === option.id
                      ? FRONTEND_COLORS.PRIMARY_ACCENT
                      : FRONTEND_COLORS.GRAY_100,
                  color:
                    mode === option.id
                      ? FRONTEND_COLORS.WHITE
                      : FRONTEND_COLORS.GRAY_600,
                  boxShadow:
                    mode === option.id ? FRONTEND_COLORS.SHADOW_MD : "none",
                }}
                className="rounded-lg px-6 py-2 text-sm font-semibold transition"
                onMouseEnter={(e) => {
                  if (mode === option.id) {
                    e.target.style.backgroundColor =
                      FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                  }
                }}
                onMouseLeave={(e) => {
                  if (mode === option.id) {
                    e.target.style.backgroundColor =
                      FRONTEND_COLORS.PRIMARY_ACCENT;
                  }
                }}
              >
                {option.label}
              </button>
            ))}
          </div>

          {mode === "db" ? (
            <form onSubmit={handleDbSubmit} className="space-y-6">
              {/* Email Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: FRONTEND_COLORS.GRAY_700 }}
                >
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                  style={{
                    backgroundColor: FRONTEND_COLORS.WHITE,
                    color: FRONTEND_COLORS.GRAY_900,
                    borderColor: FRONTEND_COLORS.BORDER_DEFAULT,
                    border: `1px solid ${FRONTEND_COLORS.BORDER_DEFAULT}`,
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT;
                    e.target.style.boxShadow = `0 0 0 3px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = FRONTEND_COLORS.BORDER_DEFAULT;
                    e.target.style.boxShadow = "none";
                  }}
                  placeholder="your@email.com"
                  required
                />
              </div>

              {/* Password Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: FRONTEND_COLORS.GRAY_700 }}
                >
                  Password *
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                  style={{
                    backgroundColor: FRONTEND_COLORS.WHITE,
                    color: FRONTEND_COLORS.GRAY_900,
                    borderColor: FRONTEND_COLORS.BORDER_DEFAULT,
                    border: `1px solid ${FRONTEND_COLORS.BORDER_DEFAULT}`,
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = FRONTEND_COLORS.PRIMARY_ACCENT;
                    e.target.style.boxShadow = `0 0 0 3px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = FRONTEND_COLORS.BORDER_DEFAULT;
                    e.target.style.boxShadow = "none";
                  }}
                  placeholder="Enter your password"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl px-4 py-3 text-sm font-semibold shadow-lg transition"
                style={{
                  backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                  color: FRONTEND_COLORS.WHITE,
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor =
                      FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                    e.target.style.boxShadow = FRONTEND_COLORS.SHADOW_XL;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor =
                      FRONTEND_COLORS.PRIMARY_ACCENT;
                    e.target.style.boxShadow = FRONTEND_COLORS.SHADOW_MD;
                  }
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="w-4 h-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      ></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>
          ) : (
            <div
              className="flex justify-center rounded-2xl border p-6 shadow-sm"
              style={{
                backgroundColor: FRONTEND_COLORS.GRAY_50,
                borderColor: FRONTEND_COLORS.BORDER_DEFAULT,
              }}
            >
              <div className="w-full max-w-sm">
                <SocialSignIn
                  appearance={{
                    baseTheme: "light",
                    elements: {
                      formButtonPrimary:
                        "bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-sm normal-case font-semibold",
                      card: "shadow-none border-0",
                    },
                  }}
                  signUpUrl="/signup"
                  redirectUrl="/signin"
                />
              </div>
            </div>
          )}

          <p
            className="mt-8 text-center text-sm"
            style={{ color: FRONTEND_COLORS.GRAY_600 }}
          >
            Don't have an account?{" "}
            <a
              href="/signup"
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              className="font-semibold transition"
              onMouseEnter={(e) =>
                (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
              }
              onMouseLeave={(e) =>
                (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT)
              }
            >
              Sign up here
            </a>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default SignIn;
