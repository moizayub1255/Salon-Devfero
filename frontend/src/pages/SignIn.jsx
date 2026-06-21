import React, { useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import { useGoogleLogin } from "@react-oauth/google";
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

  // Initialize Facebook SDK on mount
  useEffect(() => {
    const fbAppId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (fbAppId && typeof window !== "undefined") {
      const script = document.createElement("script");
      script.async = true;
      script.defer = true;
      script.crossOrigin = "anonymous";
      script.src = "https://connect.facebook.net/en_US/sdk.js";
      document.body.appendChild(script);

      window.fbAsyncInit = function () {
        if (window.FB) {
          FB.init({
            appId: fbAppId,
            xfbml: true,
            version: "v18.0",
          });
        }
      };
    }
  }, []);

  const googleLogin = useGoogleLogin({
    onSuccess: async (response) => {
      handleOAuthSuccess({
        provider: "google",
        accessToken: response.access_token,
      });
    },
    onError: () => {
      toast.push("Google login failed", "error");
    },
  });

  const handleFacebookLogin = () => {
    if (!window.FB) {
      toast.push(
        "Facebook requires HTTPS. For localhost: use ngrok http 5173, or test with Google instead.",
        "error",
      );
      return;
    }

    window.FB.login(
      (response) => {
        if (response.authResponse) {
          handleOAuthSuccess({
            provider: "facebook",
            accessToken: response.authResponse.accessToken,
          });
        } else {
          toast.push("Facebook login cancelled", "error");
        }
      },
      { scope: "public_profile" },
    );
  };

  const handleOAuthSuccess = async (oauthData) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/oauth-signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(oauthData),
      });

      const data = await response.json();
      if (!response.ok) {
        toast.push(
          data.message || `${oauthData.provider} authentication failed`,
          "error",
        );
        setLoading(false);
        return;
      }

      saveLocalUser(
        data.user,
        data.token,
        `Signed in successfully via ${oauthData.provider.charAt(0).toUpperCase() + oauthData.provider.slice(1)}!`,
      );
    } catch (error) {
      toast.push(error.message || "Authentication failed", "error");
      setLoading(false);
    }
  };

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
            <div className="space-y-6">
              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div
                    className="w-full border-t"
                    style={{ borderColor: FRONTEND_COLORS.BORDER_DEFAULT }}
                  ></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span
                    className="px-2 bg-white"
                    style={{ color: FRONTEND_COLORS.GRAY_500 }}
                  >
                    Or continue with
                  </span>
                </div>
              </div>

              {/* Social Login Buttons */}
              <div className="grid grid-cols-2 gap-4">
                {/* Google */}
                <button
                  type="button"
                  onClick={() => googleLogin()}
                  disabled={loading}
                  className="relative rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition"
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #DADCE0",
                    color: "#3C4043",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#F8F9FA";
                      e.currentTarget.style.boxShadow =
                        "0 2px 8px rgba(0, 0, 0, 0.1)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#FFFFFF";
                      e.currentTarget.style.boxShadow =
                        "0 1px 3px rgba(0, 0, 0, 0.08)";
                    }
                  }}
                  title="Sign in with Google"
                >
                  <svg
                    className="w-5 h-5 mx-auto"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span className="hidden sm:inline">Google</span>
                </button>

                {/* Facebook */}
                <button
                  type="button"
                  onClick={handleFacebookLogin}
                  disabled={loading}
                  className="relative rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition"
                  style={{
                    backgroundColor: "#1877F2",
                    border: "1px solid #1877F2",
                    color: "#FFFFFF",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#0A66C2";
                      e.currentTarget.style.borderColor = "#0A66C2";
                      e.currentTarget.style.boxShadow =
                        "0 2px 8px rgba(24, 119, 242, 0.3)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#1877F2";
                      e.currentTarget.style.borderColor = "#1877F2";
                      e.currentTarget.style.boxShadow =
                        "0 1px 3px rgba(0, 0, 0, 0.08)";
                    }
                  }}
                  title="Sign in with Facebook"
                >
                  <svg
                    className="w-5 h-5 mx-auto"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span className="hidden sm:inline">Facebook</span>
                </button>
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
