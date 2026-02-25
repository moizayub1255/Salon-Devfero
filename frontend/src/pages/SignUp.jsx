import React, { useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { THEME } from "../config/theme";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SignUp = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.push("Image size must be less than 5MB", "error");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.push("Please select a valid image file", "error");
        return;
      }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.push("Passwords do not match", "error");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("password", form.password);

      // Only append image if one was selected
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        body: formData,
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
            profileImage: user.profileImage,
            role: user.role,
            token: data.token,
          }),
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
            {/* Profile Image Upload Section - Now on Top */}
            <div className="mb-8 text-center">
              <div className="relative inline-block">
                <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                  {profileImagePreview ? (
                    <img
                      src={profileImagePreview}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg
                        className="w-16 h-16 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                  )}
                </div>
                <label
                  htmlFor="profile-image-upload"
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-all transform hover:scale-105"
                  style={{ backgroundColor: THEME.PRIMARY }}
                  onMouseOver={(e) =>
                    (e.target.style.backgroundColor = THEME.PRIMARY_DARK)
                  }
                  onMouseOut={(e) =>
                    (e.target.style.backgroundColor = THEME.PRIMARY)
                  }
                >
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <input
                    id="profile-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="mt-4">
                <label
                  htmlFor="profile-image-upload"
                  className="text-sm cursor-pointer transition-colors font-medium"
                  style={{ color: THEME.PRIMARY }}
                  onMouseOver={(e) =>
                    (e.target.style.color = THEME.PRIMARY_DARK)
                  }
                  onMouseOut={(e) => (e.target.style.color = THEME.PRIMARY)}
                >
                  {profileImagePreview
                    ? "Change profile photo"
                    : "Upload profile photo"}
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  Max file size: 5MB • JPG, PNG, GIF, WebP
                </p>
              </div>
            </div>

            <h2
              className="text-3xl font-semibold mb-2 text-center"
              style={{ color: THEME.TEXT_SECONDARY }}
            >
              Create Your Account
            </h2>
            <p
              className="mb-8 text-center"
              style={{ color: THEME.TEXT_SECONDARY }}
            >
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
                  className="w-full px-4 py-2 border rounded-md focus:outline-none"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    boxShadow: `0 0 0 3px ${THEME.PRIMARY}33`,
                  }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="w-full px-4 py-2 border rounded-md focus:outline-none"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    boxShadow: `0 0 0 3px ${THEME.PRIMARY}33`,
                  }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="w-full px-4 py-2 border rounded-md focus:outline-none"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    boxShadow: `0 0 0 3px ${THEME.PRIMARY}33`,
                  }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="w-full px-4 py-2 border rounded-md focus:outline-none"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    boxShadow: `0 0 0 3px ${THEME.PRIMARY}33`,
                  }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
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
                  className="w-full px-4 py-2 border rounded-md focus:outline-none"
                  style={{
                    borderColor: THEME.BG_LIGHT,
                    boxShadow: `0 0 0 3px ${THEME.PRIMARY}33`,
                  }}
                  onFocus={(e) =>
                    (e.target.style.boxShadow = `0 0 0 3px ${THEME.PRIMARY}33`)
                  }
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 text-white font-medium rounded-md transition-all"
                style={{ backgroundColor: THEME.PRIMARY }}
                onMouseEnter={(e) =>
                  (e.target.style.backgroundColor = THEME.PRIMARY_DARK)
                }
                onMouseLeave={(e) =>
                  (e.target.style.backgroundColor = THEME.PRIMARY)
                }
                disabled={loading}
              >
                {loading ? "Signing up..." : "Sign Up"}
              </button>
            </form>

            <p className="text-sm text-[#3D3D3D] mt-6 text-center">
              Already have an account?{" "}
              <a
                href="/signin"
                style={{ color: THEME.PRIMARY }}
                className="hover:underline cursor-pointer"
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
