const USER_STORAGE_KEY = "user";
const LOGOUT_FLAG_KEY = "userLoggedOut";

export const clearLogoutFlag = () => {
  try {
    sessionStorage.removeItem(LOGOUT_FLAG_KEY);
  } catch (error) {
    console.warn("Failed to clear logout flag", error);
  }
};

export const isLogoutFlagged = () => {
  try {
    return sessionStorage.getItem(LOGOUT_FLAG_KEY) === "1";
  } catch (error) {
    return false;
  }
};

export const clearLocalUser = () => {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (error) {
    console.warn("Failed to remove local user", error);
  }

  try {
    sessionStorage.setItem(LOGOUT_FLAG_KEY, "1");
  } catch (error) {
    console.warn("Failed to set logout flag", error);
  }

  try {
    window.dispatchEvent(new Event("userChanged"));
  } catch (error) {
    console.warn("Could not dispatch userChanged event", error);
  }
};

export const safeLogout = async ({ signOut, redirectTo = "/signin" } = {}) => {
  clearLocalUser();

  if (typeof signOut === "function") {
    try {
      await signOut({ redirectUrl: redirectTo });
      return;
    } catch (error) {
      console.error("Clerk sign-out failed", error);
    }
  }

  window.location.href = redirectTo;
};
