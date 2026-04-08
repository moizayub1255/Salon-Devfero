import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import Layout from "../components/Layout";

const ClerkDebug = () => {
  const { user, isLoaded, isSignedIn } = useUser();
  const [localUser, setLocalUser] = useState(null);
  const [clerkUserData, setClerkUserData] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) {
      setLocalUser(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (isLoaded && user) {
      setClerkUserData({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        imageUrl: user.imageUrl,
        primaryEmailAddress: user.primaryEmailAddress,
        emailAddresses: user.emailAddresses,
      });
    }
  }, [isLoaded, user]);

  return (
    <Layout>
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Clerk Debug Info</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Clerk Status */}
            <div className="bg-gray-100 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4">Clerk Status</h2>
              <div className="space-y-2">
                <p>
                  <strong>isLoaded:</strong> {isLoaded ? "✅ true" : "❌ false"}
                </p>
                <p>
                  <strong>isSignedIn:</strong>{" "}
                  {isSignedIn ? "✅ true" : "❌ false"}
                </p>
                <p>
                  <strong>Has User:</strong> {user ? "✅ yes" : "❌ no"}
                </p>
              </div>
            </div>

            {/* Clerk User Data */}
            <div className="bg-gray-100 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4">Clerk User Data</h2>
              <pre className="text-xs overflow-auto max-h-64 bg-white p-4 rounded">
                {clerkUserData
                  ? JSON.stringify(clerkUserData, null, 2)
                  : "No user data"}
              </pre>
            </div>

            {/* LocalStorage User */}
            <div className="bg-gray-100 p-6 rounded-lg md:col-span-2">
              <h2 className="text-xl font-bold mb-4">LocalStorage User</h2>
              <pre className="text-xs overflow-auto max-h-64 bg-white p-4 rounded">
                {localUser
                  ? JSON.stringify(localUser, null, 2)
                  : "No user in localStorage"}
              </pre>
            </div>
          </div>

          <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-bold text-blue-900 mb-2">Instructions:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>1. Go to /signup and sign up with Clerk</li>
              <li>2. After signup, you should be redirected to /</li>
              <li>
                3. Come back to this page to check if localStorage was populated
              </li>
              <li>
                4. isSignedIn should be ✅ and the profile should show in header
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ClerkDebug;
