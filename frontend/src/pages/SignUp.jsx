import React, { useEffect, useState } from "react";
import { SignUp as SocialSignUp, useUser } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import Layout from "../components/Layout";
import { clearLogoutFlag } from "../utils/auth";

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
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-3xl rounded-4xl bg-white p-8 shadow-2xl ring-1 ring-slate-200">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold text-slate-900">
              Create your salon account
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Choose how you want to register: create a database account or use
              a social provider like Google, Apple, or Facebook.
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
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  mode === option.id
                    ? "bg-amber-600 text-white shadow-lg"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {mode === "db" ? (
            <form onSubmit={handleDbSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Optional phone number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Create a password"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Confirm your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
              <SocialSignUp
                appearance={{
                  baseTheme: "light",
                  elements: {
                    formButtonPrimary:
                      "bg-amber-600 hover:bg-amber-700 text-sm normal-case",
                    card: "shadow-none border-0",
                  },
                }}
                signInUrl="/signin"
                redirectUrl="/signup"
              />
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <a
              href="/signin"
              className="font-semibold text-amber-600 hover:text-amber-700"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default SignUp;
