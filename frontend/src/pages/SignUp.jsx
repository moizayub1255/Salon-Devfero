import React, { useEffect, useState } from "react";
import { SignUp as SocialSignUp, useUser } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import Layout from "../components/Layout";
import { clearLogoutFlag } from "../utils/auth";
import { FRONTEND_COLORS } from "../config/frontendColors";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SignUp = () => {
  const { user, isLoaded, isSignedIn } = useUser();
  const navigate = useNavigate();
  const toast = useToast();
  const [mode, setMode] = useState("db");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const getRedirectPath = (role) => {
    if (!role) return "/user-dashboard";
    const lower = role.toLowerCase();
    if (lower === "admin") return "/admin";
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

  const handleDbSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.push("Name, email, and password are required", "error");
      return;
    }

    if (password !== confirmPassword) {
      toast.push("Passwords do not match", "error");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("email", email.trim());
      if (phone.trim()) {
        formData.append("phone", phone.trim());
      }
      formData.append("password", password);
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        toast.push(data.message || "Registration failed", "error");
        setLoading(false);
        return;
      }

      saveLocalUser(data.user, data.token, "Account created successfully!");
    } catch (error) {
      toast.push(error.message || "Registration failed", "error");
      setLoading(false);
    }
  };

  const syncSocialUserToDatabase = async (socialUser) => {
    try {
      const response = await fetch(`${API_BASE}/auth/clerk-signup`, {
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
          "Account created successfully via social signup!",
        );
      } else {
        toast.push(
          data.message || "Failed to register via social signup",
          "error",
        );
      }
    } catch (error) {
      toast.push(error.message || "Social registration failed", "error");
    }
  };

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      syncSocialUserToDatabase(user);
    }
  }, [isLoaded, isSignedIn, user]);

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
              Create your account
            </h1>
            <p className="text-sm" style={{ color: FRONTEND_COLORS.GRAY_500 }}>
              Join us and book your beauty services easily
            </p>
          </div>

          <div className="mb-8 flex items-center justify-center gap-3">
            {[
              { id: "db", label: "Email Sign Up" },
              { id: "social", label: "Social Sign Up" },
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
                    className="w-24 h-24 rounded-full border-2 border-dashed flex items-center justify-center overflow-hidden"
                    style={{
                      borderColor: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT,
                      backgroundColor: `${FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT}40`,
                    }}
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
                        style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT_LIGHT }}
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
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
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
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                  placeholder="Enter your full name"
                  required
                />
              </div>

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

              {/* Phone Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: FRONTEND_COLORS.GRAY_700 }}
                >
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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
                  placeholder="Your phone number"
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
                  placeholder="Create a strong password"
                  required
                />
              </div>

              {/* Confirm Password Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: FRONTEND_COLORS.GRAY_700 }}
                >
                  Confirm Password *
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                  placeholder="Confirm your password"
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
                    Creating account...
                  </span>
                ) : (
                  "Create Account"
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
                <SocialSignUp
                  appearance={{
                    baseTheme: "light",
                    elements: {
                      formButtonPrimary:
                        "bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-sm normal-case font-semibold",
                      card: "shadow-none border-0",
                    },
                  }}
                  signInUrl="/signin"
                  redirectUrl="/signup"
                />
              </div>
            </div>
          )}

          <p
            className="mt-8 text-center text-sm"
            style={{ color: FRONTEND_COLORS.GRAY_600 }}
          >
            Already have an account?{" "}
            <a
              href="/signin"
              style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
              className="font-semibold transition"
              onMouseEnter={(e) =>
                (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
              }
              onMouseLeave={(e) =>
                (e.target.style.color = FRONTEND_COLORS.PRIMARY_ACCENT)
              }
            >
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default SignUp;
