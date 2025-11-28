import React, { useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SignUp = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.push("Passwords do not match", "error");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      };

      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const user = data.user;
        localStorage.setItem(
          "user",
          JSON.stringify({
            _id: user._id,
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            token: data.token,
          })
        );
        // Notify app that user state changed
        try {
          window.dispatchEvent(new Event("userChanged"));
        } catch (e) {
          console.warn("Could not dispatch userChanged event", e);
        }
        toast.push("Account created", "success");
        if (user.role && user.role.toLowerCase() === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      } else {
        toast.push(data.message || "Registration failed", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex min-h-screen bg-white">
        <div className="hidden md:block md:w-1/2">
          <img
            src="/grid2.webp"
            alt="Founder"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="w-full md:w-1/2 flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            <h2 className="text-3xl font-semibold text-[#3D3D3D] mb-6">
              Create Your Account
            </h2>
            <p className="text-[#3D3D3D] mb-8">
              Join us and start your journey today.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  placeholder="Enter your phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, confirmPassword: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-[#C59D5F] text-white font-medium rounded-md hover:bg-[#b48c52] transition-all"
                disabled={loading}
              >
                {loading ? "Signing up..." : "Sign Up"}
              </button>
            </form>

            <p className="text-sm text-[#3D3D3D] mt-6 text-center">
              Already have an account?{" "}
              <a
                href="/signin"
                className="text-[#C59D5F] hover:underline cursor-pointer"
              >
                Sign In
              </a>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SignUp;
