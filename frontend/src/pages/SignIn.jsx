import React, { useEffect, useState } from "react";
import { SignIn as ClerkSignIn } from "@clerk/react";
import { useUser } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import Layout from "../components/Layout";

const API_BASE = import.meta.env.VITE_USER_API || "http://localhost:4002/api";

const SignIn = () => {
  const { user, isLoaded, isSignedIn } = useUser();
  const navigate = useNavigate();
  const toast = useToast();
  const [isSyncing, setIsSyncing] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [lastErrorTime, setLastErrorTime] = useState(0); // Track error timing to prevent duplicates

  // First effect: Check if user is already signed in and redirect
  useEffect(() => {
    if (isLoaded) {
      if (isSignedIn && user) {
        // User is already signed in, sync and redirect
        if (!isSyncing) {
          setIsSyncing(true);
          syncUserToDatabase(user);
        }
      } else {
        // User not signed in, allow rendering the form
        setShouldRender(true);
      }
    }
  }, [isLoaded, isSignedIn, user, isSyncing]);

  const syncUserToDatabase = async (clerkUser) => {
    try {
      console.log("Syncing user to database:", clerkUser);

      const response = await fetch(`${API_BASE}/auth/clerk-signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clerkId: clerkUser.id,
          email:
            clerkUser.primaryEmailAddress?.emailAddress ||
            clerkUser.emailAddresses?.[0]?.emailAddress,
          name:
            `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
            clerkUser.username ||
            "User",
          profileImage: clerkUser.imageUrl,
        }),
      });

      const data = await response.json();
      console.log("Sync response:", data);

      if (data.success && data.user) {
        const userInfo = data.user;
        const userObj = {
          _id: userInfo._id,
          id: userInfo._id,
          clerkId: userInfo.clerkId,
          name: userInfo.name,
          email: userInfo.email,
          profileImage: userInfo.profileImage,
          staffId: userInfo.staffId || null,
          role: userInfo.role,
          token: data.token,
        };

        console.log("Storing user:", userObj);
        localStorage.setItem("user", JSON.stringify(userObj));

        try {
          window.dispatchEvent(new Event("userChanged"));
        } catch (e) {
          console.warn("Could not dispatch userChanged event", e);
        }

        toast.push("Signed in successfully!", "success");

        // Small delay to ensure localStorage is updated
        setTimeout(() => {
          if (userInfo.role && userInfo.role.toLowerCase() === "admin") {
            navigate("/admin");
          } else if (userInfo.role && userInfo.role.toLowerCase() === "staff") {
            navigate("/worker-dashboard");
          } else if (
            userInfo.role &&
            userInfo.role.toLowerCase() === "manager"
          ) {
            navigate("/manager-dashboard");
          } else {
            navigate("/");
          }
        }, 500);
      } else {
        console.error("Sync failed:", data);
        // Prevent duplicate error toasts
        const now = Date.now();
        if (now - lastErrorTime > 1000) {
          let errorMsg = data.message || "Failed to sign in";

          // Format error message for user
          if (data.message?.includes("E11000")) {
            if (data.message.includes("email")) {
              errorMsg = "This email is already registered. Please try again.";
            } else {
              errorMsg = "An account error occurred. Please try again.";
            }
          }

          toast.push(errorMsg, "error");
          setLastErrorTime(now);
        }
        setIsSyncing(false);
      }
    } catch (error) {
      console.error("Error syncing user:", error);
      // Prevent duplicate error toasts
      const now = Date.now();
      if (now - lastErrorTime > 1000) {
        toast.push("Error: " + error.message, "error");
        setLastErrorTime(now);
      }
      setIsSyncing(false);
    }
  };

  // Show loading state while checking auth
  if (!isLoaded) {
    return (
      <Layout>
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  // If already signed in, show loading while syncing
  if (!shouldRender) {
    return (
      <Layout>
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
            <p className="mt-4 text-gray-600">Setting up your account...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
            <p className="mt-2 text-gray-600">Sign in to your salon account</p>
          </div>

          <ClerkSignIn
            appearance={{
              baseTheme: "light",
              elements: {
                formButtonPrimary:
                  "bg-amber-600 hover:bg-amber-700 text-sm normal-case",
                card: "shadow-lg",
              },
            }}
            signUpUrl="/signup"
            redirectUrl="/"
          />
        </div>
      </div>
    </Layout>
  );
};

export default SignIn;
