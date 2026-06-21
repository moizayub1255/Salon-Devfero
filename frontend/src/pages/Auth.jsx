import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { useToast } from "../components/Toast";
import Layout from "../components/Layout";
import { clearLogoutFlag } from "../utils/auth";
import { FRONTEND_COLORS } from "../config/frontendColors";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const Auth = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);

  // Email/Password form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // Initialize Facebook SDK on mount
  useEffect(() => {
    const fbAppId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (fbAppId && typeof window !== "undefined") {
      // Load Facebook SDK
      const script = document.createElement("script");
      script.async = true;
      script.defer = true;
      script.crossOrigin = "anonymous";
      script.src = "https://connect.facebook.net/en_US/sdk.js";
      document.body.appendChild(script);

      // Set up initialization callback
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

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();

    if (isSignup) {
      // Signup validation
      if (
        !formData.name.trim() ||
        !formData.email.trim() ||
        !formData.password.trim()
      ) {
        toast.push("Name, email, and password are required", "error");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        toast.push("Passwords do not match", "error");
        return;
      }
    } else {
      // Login validation
      if (!formData.email.trim() || !formData.password.trim()) {
        toast.push("Email and password are required", "error");
        return;
      }
    }

    setLoading(true);

    try {
      if (isSignup) {
        const formDataObj = new FormData();
        formDataObj.append("name", formData.name.trim());
        formDataObj.append("email", formData.email.trim());
        if (formData.phone.trim()) {
          formDataObj.append("phone", formData.phone.trim());
        }
        formDataObj.append("password", formData.password);
        if (profileImage) {
          formDataObj.append("profileImage", profileImage);
        }

        const response = await fetch(`${API_BASE}/auth/register`, {
          method: "POST",
          body: formDataObj,
        });

        const data = await response.json();
        if (!response.ok) {
          toast.push(data.message || "Registration failed", "error");
          setLoading(false);
          return;
        }

        saveLocalUser(data.user, data.token, "Account created successfully!");
      } else {
        const response = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          toast.push(data.message || "Invalid email or password", "error");
          setLoading(false);
          return;
        }

        saveLocalUser(data.user, data.token, "Signed in successfully!");
      }
    } catch (error) {
      toast.push(
        error.message || (isSignup ? "Registration failed" : "Sign in failed"),
        "error",
      );
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    console.log("Google response:", credentialResponse);
    setLoading(true);
    try {
      // Handle both ID token and access token responses
      let token = null;

      if (credentialResponse?.credential) {
        token = credentialResponse.credential;
      } else if (credentialResponse?.access_token) {
        token = credentialResponse.access_token;
      } else if (credentialResponse?.id_token) {
        token = credentialResponse.id_token;
      } else if (typeof credentialResponse === "string") {
        token = credentialResponse;
      }

      if (!token) {
        console.error("Token extraction failed. Response:", credentialResponse);
        toast.push("Failed to get Google token. Check console logs.", "error");
        setLoading(false);
        return;
      }

      console.log("Extracted token:", token.substring(0, 50) + "...");

      // Send the token to backend for verification and user creation/login
      const response = await fetch(`${API_BASE}/auth/oauth-signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          token: token,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        toast.push(data.message || "Google authentication failed", "error");
        setLoading(false);
        return;
      }

      saveLocalUser(
        data.user,
        data.token,
        "Signed in successfully via Google!",
      );
    } catch (error) {
      console.error("Google auth error:", error);
      toast.push(error.message || "Google authentication failed", "error");
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    flow: "implicit",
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

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    });
    setProfileImage(null);
    setProfileImagePreview(null);
  };

  const toggleMode = () => {
    resetForm();
    setIsSignup(!isSignup);
  };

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
          {/* Header */}
          <div className="mb-8 text-center">
            <h1
              className="text-4xl font-bold mb-2"
              style={{ color: FRONTEND_COLORS.GRAY_900 }}
            >
              {isSignup ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-sm" style={{ color: FRONTEND_COLORS.GRAY_500 }}>
              {isSignup
                ? "Join us and book your beauty services easily"
                : "Sign in to access your beauty service bookings"}
            </p>
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-6 mb-8">
            {isSignup && (
              <>
                {/* Profile Image Upload */}
                <div className="flex flex-col items-center">
                  <label
                    className="block text-sm font-medium mb-3"
                    style={{ color: FRONTEND_COLORS.GRAY_700 }}
                  >
                    Profile Photo (Optional)
                  </label>
                  <div className="relative">
                    <div
                      className="w-24 h-24 rounded-full border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer"
                      style={{
                        borderColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT,
                        backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT}40`,
                      }}
                      onClick={() =>
                        document.getElementById("profileImage").click()
                      }
                    >
                      {profileImagePreview ? (
                        <img
                          src={profileImagePreview}
                          alt="Profile preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg
                          className="w-10 h-10"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          style={{
                            color: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT,
                          }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                      )}
                    </div>
                    <input
                      id="profileImage"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>
                  <p
                    className="mt-2 text-xs"
                    style={{ color: FRONTEND_COLORS.GRAY_500 }}
                  >
                    Click to upload photo
                  </p>
                </div>

                {/* Name Field */}
                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{ color: FRONTEND_COLORS.GRAY_700 }}
                  >
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                    style={{
                      backgroundColor: FRONTEND_COLORS.WHITE,
                      color: FRONTEND_COLORS.GRAY_900,
                      border: `1px solid ${FRONTEND_COLORS.BORDER_DEFAULT}`,
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor =
                        FRONTEND_COLORS.PRIMARY_ACCENT;
                      e.target.style.boxShadow = `0 0 0 3px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor =
                        FRONTEND_COLORS.BORDER_DEFAULT;
                      e.target.style.boxShadow = "none";
                    }}
                    placeholder="John Doe"
                    required
                  />
                </div>

                {/* Phone Field */}
                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{ color: FRONTEND_COLORS.GRAY_700 }}
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                    style={{
                      backgroundColor: FRONTEND_COLORS.WHITE,
                      color: FRONTEND_COLORS.GRAY_900,
                      border: `1px solid ${FRONTEND_COLORS.BORDER_DEFAULT}`,
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor =
                        FRONTEND_COLORS.PRIMARY_ACCENT;
                      e.target.style.boxShadow = `0 0 0 3px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor =
                        FRONTEND_COLORS.BORDER_DEFAULT;
                      e.target.style.boxShadow = "none";
                    }}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </>
            )}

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
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                style={{
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  color: FRONTEND_COLORS.GRAY_900,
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
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                style={{
                  backgroundColor: FRONTEND_COLORS.WHITE,
                  color: FRONTEND_COLORS.GRAY_900,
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
                placeholder={
                  isSignup ? "Create a password" : "Enter your password"
                }
                required
              />
            </div>

            {/* Confirm Password Field (Signup only) */}
            {isSignup && (
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: FRONTEND_COLORS.GRAY_700 }}
                >
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full rounded-xl px-4 py-3 shadow-sm transition"
                  style={{
                    backgroundColor: FRONTEND_COLORS.WHITE,
                    color: FRONTEND_COLORS.GRAY_900,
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
                  placeholder="Confirm your password"
                  required
                />
              </div>
            )}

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
                  {isSignup ? "Creating account..." : "Signing in..."}
                </span>
              ) : isSignup ? (
                "Create Account"
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative mb-8">
            <div
              className="absolute inset-0 flex items-center"
              style={{ borderTopColor: FRONTEND_COLORS.BORDER_DEFAULT }}
            >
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

          {/* OAuth Buttons */}
          <div className="grid grid-cols-2 gap-4 mb-8">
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

          {/* Toggle Button */}
          <p
            className="text-center text-sm"
            style={{ color: FRONTEND_COLORS.GRAY_600 }}
          >
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              onClick={toggleMode}
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              className="font-semibold transition hover:underline"
              onMouseEnter={(e) =>
                (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
              }
              onMouseLeave={(e) =>
                (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT)
              }
            >
              {isSignup ? "Sign in here" : "Sign up here"}
            </button>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Auth;
