import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { citizenLogin } from "../../aiComplaintApi";

const AIAuthContext = createContext(null);

const TOKEN_KEY = "aiToken";
const CITIZEN_KEY = "aiCitizen";

const readStoredCitizen = () => {
  try {
    return JSON.parse(localStorage.getItem(CITIZEN_KEY) || "null");
  } catch {
    return null;
  }
};

export const AIAuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [citizen, setCitizen] = useState(readStoredCitizen);
  const [loading, setLoading] = useState(false);

  const login = async ({ mobile_number, password }) => {
    setLoading(true);

    try {
      const response = await citizenLogin({ mobile_number, password });
      const result = response?.data?.data || response?.data || {};

      if (!result.token) {
        throw new Error(result.message || "Login response did not contain an authentication token.");
      }

      const profile = {
        role: result.role,
        citizen_id: result.citizen_id,
        name: result.name,
        mobile_number: result.mobile_number || mobile_number,
        municipality: result.municipality,
      };

      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(CITIZEN_KEY, JSON.stringify(profile));

      setToken(result.token);
      setCitizen(profile);

      return profile;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CITIZEN_KEY);
    setToken(null);
    setCitizen(null);
  };

  useEffect(() => {
    // Keep context synchronized if another tab logs out.
    const handleStorage = (event) => {
      if (event.key === TOKEN_KEY || event.key === CITIZEN_KEY) {
        setToken(localStorage.getItem(TOKEN_KEY));
        setCitizen(readStoredCitizen());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const value = useMemo(
    () => ({
      token,
      citizen,
      isAuthenticated: Boolean(token),
      loading,
      login,
      logout,
    }),
    [token, citizen, loading]
  );

  return <AIAuthContext.Provider value={value}>{children}</AIAuthContext.Provider>;
};

export const useAIAuth = () => {
  const context = useContext(AIAuthContext);
  if (!context) {
    throw new Error("useAIAuth must be used inside AIAuthProvider");
  }
  return context;
};
