import React, { createContext, useContext } from "react";

const UserDashboardContext = createContext();

export const useUserDashboard = () => {
  const context = useContext(UserDashboardContext);
  if (!context) {
    throw new Error(
      "useUserDashboard must be used within UserDashboardProvider",
    );
  }
  return context;
};

export default UserDashboardContext;
