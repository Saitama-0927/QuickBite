import { createContext, useContext, useEffect, useState } from "react";

import http from "../api/http.js";
import { disableGoogleAutoSelect } from "../api/loadGoogleIdentity.js";

const AuthContext = createContext(null);

const STORAGE_KEY = "foodAuth";

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncProfile = async () => {
      if (!auth?.token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await http.get("/auth/me");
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

    syncProfile();
  }, []);

  const persistAuth = (user) => {
    const nextAuth = {
      token: user.token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar || "",
        role: user.role,
        addresses: user.addresses || [],
      },
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    return nextAuth;
  };

  const register = async (payload) => {
    const { data } = await http.post("/auth/register", payload);
    return persistAuth(data.user);
  };

  const login = async (payload) => {
    const { data } = await http.post("/auth/login", payload);
    return persistAuth(data.user);
  };

  const googleLogin = async (credential) => {
    const { data } = await http.post("/auth/google", { credential });
    return persistAuth(data.user);
  };

  const logout = () => {
    disableGoogleAutoSelect();
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  };

  const refreshProfile = async () => {
    const { data } = await http.get("/auth/me");
    const nextAuth = {
      token: auth.token,
      user: data.user,
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        user: auth?.user || null,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token),
        loading,
        login,
        googleLogin,
        register,
        logout,
        refreshProfile,
        persistAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
