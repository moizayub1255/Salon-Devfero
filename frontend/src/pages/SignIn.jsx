import React, { useEffect, useState } from "react";
import { SignIn as SocialSignIn, useClerk, useUser } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import Layout from "../components/Layout";
import { clearLogoutFlag, isLogoutFlagged } from "../utils/auth";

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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-amber-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl ring-1 ring-slate-100">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              Welcome back
            </h1>
            <p className="text-slate-500 text-sm">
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
                className={`rounded-lg px-6 py-2 text-sm font-semibold transition ${
                  mode === option.id
                    ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-lg"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {mode === "db" ? (
            <form onSubmit={handleDbSubmit} className="space-y-6">
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                  placeholder="your@email.com"
                  required
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                  placeholder="Enter your password"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl hover:from-amber-700 hover:to-amber-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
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
            <div className="flex justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50 p-6 shadow-sm">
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

          <p className="mt-8 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <a
              href="/signup"
              className="font-semibold text-amber-600 hover:text-amber-700 transition"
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
