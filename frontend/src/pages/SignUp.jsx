import React from "react";
import Layout from "../components/Layout";

const SignUp = () => {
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

            <form className="space-y-5">
              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Create a password"
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                />
              </div>

              <div>
                <label className="block text-[#3D3D3D] font-medium mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  className="w-full px-4 py-2 border border-[#F7E9E3] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C59D5F]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-[#C59D5F] text-white font-medium rounded-md hover:bg-[#b48c52] transition-all"
              >
                Sign Up
              </button>
            </form>

            <p className="text-sm text-[#3D3D3D] mt-6 text-center">
              Already have an account?{" "}
              <a href="/signin" className="text-[#C59D5F] hover:underline">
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
