import { createContext, useContext, useEffect, useState } from "react";

import http from "../api/http.js";
import { disableGoogleAutoSelect } from "../api/loadGoogleIdentity.js";

const AdminAuthContext = createContext(null);
const STORAGE_KEY = "foodAdminAuth";

export const AdminAuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      if (!auth?.token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await http.get("/auth/me");
        if (data.user.role !== "admin") {
          throw new Error("Admin access required");
        }

        const nextAuth = {
          token: auth.token,
          user: data.user,
        };
        setAuth(nextAuth);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
      } catch (_error) {
        localStorage.removeItem(STORAGE_KEY);
        setAuth(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  const login = async (payload) => {
    const { data } = await http.post("/auth/login", payload);
    if (data.user.role !== "admin") {
      throw new Error("This account is not an admin");
    }

    const nextAuth = {
      token: data.user.token,
      user: data.user,
    };

    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  };

  const googleLogin = async (credential) => {
    const { data } = await http.post("/auth/google/admin", { credential });
    if (data.user.role !== "admin") {
      throw new Error("This Google account is not an admin");
    }

    const nextAuth = {
      token: data.user.token,
      user: data.user,
    };

    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  };

  const logout = () => {
    disableGoogleAutoSelect();
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        auth,
        user: auth?.user || null,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token),
        loading,
        login,
        googleLogin,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
