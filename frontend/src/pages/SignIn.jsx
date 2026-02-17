import React, { useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SignIn = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const user = data.user;
        // store user and token
        localStorage.setItem(
          "user",
          JSON.stringify({
            _id: user._id,
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            profileImage: user.profileImage || null,
            staffId: user.staffId || null,
            role: user.role,
            token: data.token,
          }),
        );

        toast.push("Signed in successfully", "success");
        // Notify the rest of the app that the user object changed so
        // protected-route state in `App.jsx` can update immediately.
        try {
          window.dispatchEvent(new Event("userChanged"));
        } catch (e) {
          console.warn("Could not dispatch userChanged event", e);
        }

        if (user.role && user.role.toLowerCase() === "admin") {
          navigate("/admin");
        } else if (user.role && user.role.toLowerCase() === "staff") {
          navigate("/worker-dashboard");
        } else if (user.role && user.role.toLowerCase() === "manager") {
          navigate("/manager-dashboard");
        } else {
          navigate("/");
        }
      } else {
        toast.push(data.message || "Invalid credentials", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Sign in failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex min-h-screen bg-white">
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 ">
          <div className="max-w-md w-full">
            <h2
              className="text-3xl font-semibold mb-6"
              style={{ color: THEME.TEXT_SECONDARY }}
            >
              Welcome Back
            </h2>
            <p className="mb-8" style={{ color: THEME.TEXT_SECONDARY }}>
              Sign in to continue your journey with us.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  className="block font-medium mb-2"
                  style={{ color: THEME.TEXT_SECONDARY }}
                >
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    "--tw-ring-color": THEME.PRIMARY,
                  }}
                  required
                />
              </div>

              <div>
                <label
                  className="block font-medium mb-2"
                  style={{ color: THEME.TEXT_SECONDARY }}
                >
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    "--tw-ring-color": THEME.PRIMARY,
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 text-white font-medium rounded-md transition-all"
                style={{
                  backgroundColor: THEME.PRIMARY,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = THEME.PRIMARY_DARK)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = THEME.PRIMARY)
                }
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p
              className="text-sm mt-6 text-center"
              style={{ color: THEME.TEXT_SECONDARY }}
            >
              Don’t have an account?{" "}
              <a
                href="/signup"
                style={{ color: THEME.PRIMARY }}
                className="hover:underline cursor-pointer"
              >
                Create one
              </a>
            </p>
          </div>
        </div>

        <div className="hidden md:block md:w-1/2">
          <img
            src="/founder.jpg"
            alt="Founder"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </Layout>
  );
};

export default SignIn;
