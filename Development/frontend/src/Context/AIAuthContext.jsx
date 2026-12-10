
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  citizenLogin,
  officerLogin as officerLoginApi,
  corporatorLogin as corporatorLoginApi,
} from "../../aiComplaintApi";

const AIAuthContext = createContext(null);

const TOKEN_KEY = "aiToken";
const CITIZEN_KEY = "aiCitizen";
const OFFICER_KEY = "aiOfficer";
const CORPORATOR_KEY = "aiCorporator";

const readStoredData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};

export const AIAuthProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY)
  );

  const [citizen, setCitizen] = useState(
    () => readStoredData(CITIZEN_KEY)
  );

  const [officer, setOfficer] = useState(
    () => readStoredData(OFFICER_KEY)
  );

  const [corporator, setCorporator] = useState(
    () => readStoredData(CORPORATOR_KEY)
  );

  const [loading, setLoading] = useState(false);

  // Clear other user profiles after a successful login
  const clearOtherProfiles = (keepKey) => {
    [CITIZEN_KEY, OFFICER_KEY, CORPORATOR_KEY].forEach((key) => {
      if (key !== keepKey) {
        localStorage.removeItem(key);
      }
    });
  };

  // Citizen Login
  const login = async ({ mobile_number, password }) => {
    setLoading(true);

    try {
      const response = await citizenLogin({
        mobile_number,
        password,
      });

      const result = response?.data?.data || response?.data || {};

      if (!result.token) {
        throw new Error(
          result.message || "Login response did not contain an authentication token."
        );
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
      clearOtherProfiles(CITIZEN_KEY);

      setToken(result.token);
      setCitizen(profile);
      setOfficer(null);
      setCorporator(null);

      return profile;
    } finally {
      setLoading(false);
    }
  };

  // Officer Login
  const officerLogin = async ({ mobile_number, password }) => {
    setLoading(true);

    try {
      const response = await officerLoginApi({
        mobile_number,
        password,
      });

      const result = response?.data?.data || response?.data || {};

      if (!result.token) {
        throw new Error(
          result.message || "Login response did not contain an authentication token."
        );
      }

      const profile = {
        role: result.role,
        officer_id: result.officer_id,
        officer_name: result.officer_name,
        municipality: result.municipality,
        department: result.department,
        department_name: result.department_name,
        ward_id: result.ward_id,
        ward_name: result.ward_name,
      };

      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(OFFICER_KEY, JSON.stringify(profile));
      clearOtherProfiles(OFFICER_KEY);

      setToken(result.token);
      setOfficer(profile);
      setCitizen(null);
      setCorporator(null);

      return profile;
    } finally {
      setLoading(false);
    }
  };

  // Corporator Login
  const corporatorLogin = async ({ mobile_number, password }) => {
    setLoading(true);

    try {
      const response = await corporatorLoginApi({
        mobile_number,
        password,
      });

      const result = response?.data?.data || response?.data || {};

      if (!result.token) {
        throw new Error(
          result.message || "Login response did not contain an authentication token."
        );
      }

      if (String(result.role || "").toLowerCase() !== "corporator") {
        throw new Error(
          "You are not authorized to access the corporator portal."
        );
      }

      const profile = {
        role: result.role,
        officer_id: result.officer_id,
        officer_name: result.officer_name,
        municipality: result.municipality,
        department: result.department,
        department_name: result.department_name,
        ward_id: result.ward_id,
        ward_name: result.ward_name,
      };

      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(CORPORATOR_KEY, JSON.stringify(profile));
      clearOtherProfiles(CORPORATOR_KEY);

      setToken(result.token);
      setCorporator(profile);
      setCitizen(null);
      setOfficer(null);

      return profile;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CITIZEN_KEY);
    localStorage.removeItem(OFFICER_KEY);
    localStorage.removeItem(CORPORATOR_KEY);

    setToken(null);
    setCitizen(null);
    setOfficer(null);
    setCorporator(null);
  };

  // Synchronize changes across browser tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (
        event.key === TOKEN_KEY ||
        event.key === CITIZEN_KEY ||
        event.key === OFFICER_KEY ||
        event.key === CORPORATOR_KEY
      ) {
        setToken(localStorage.getItem(TOKEN_KEY));
        setCitizen(readStoredData(CITIZEN_KEY));
        setOfficer(readStoredData(OFFICER_KEY));
        setCorporator(readStoredData(CORPORATOR_KEY));
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      citizen,
      officer,
      corporator,
      isAuthenticated: Boolean(token),
      isOfficer: Boolean(officer),
      isCitizen: Boolean(citizen),
      isCorporator: Boolean(corporator),
      loading,
      login,
      officerLogin,
      corporatorLogin,
      logout,
    }),
    [token, citizen, officer, corporator, loading]
  );

  return (
    <AIAuthContext.Provider value={value}>
      {children}
    </AIAuthContext.Provider>
  );
};

export const useAIAuth = () => {
  const context = useContext(AIAuthContext);

  if (!context) {
    throw new Error("useAIAuth must be used inside AIAuthProvider");
  }

  return context;
};
