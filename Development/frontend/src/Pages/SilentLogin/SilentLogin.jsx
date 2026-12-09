import React, { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import apiService from "../../../apiService";
import { useAuth } from "../../Context/AuthContext";
import axios from "axios";
import "./SilentLogin.css";

const SilentLogin = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();
  const hasTriggeredRef = useRef(false);
  const [error, setError] = useState(null);

  // Helper to sanitize parameters and guard against accidental log strings
  const sanitize = (val, fallback = "") => {
    if (!val) return fallback;
    const trimmed = String(val).trim();
    if (
      trimmed.includes("[Silent Login]") ||
      trimmed.includes("Received Parameters") ||
      trimmed.startsWith("{")
    ) {
      return fallback;
    }
    return trimmed;
  };

  const performSilentLogin = async (credentials) => {
    setError(null);

    try {
      console.log("🚀 Invoking silent authentication with:", credentials);
      let responseData = null;

      try {
        // Attempt via encrypted apiService proxy
        const res = await apiService.post("CRM-silent-auth", credentials);
        responseData = res?.data;
      } catch (proxyErr) {
        console.warn("apiService proxy failed, trying direct API call:", proxyErr);
        // Fallback to direct backend call
        const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
        const directRes = await axios.post(`${apiBase}/CRM-silent-auth`, credentials);
        responseData = directRes?.data;
      }

      console.log("✅ Silent Auth Response:", responseData);

      if (!responseData || !responseData.success) {
        throw new Error(responseData?.message || "Silent login failed.");
      }

      const { token, user, userDetails, dept, redirectUrl, applino, activityCode } = responseData;

      // Establish user session in Storage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("userDetails", JSON.stringify(userDetails));
      localStorage.setItem("ulbId", user?.out_OrgId || credentials.UBLID);
      localStorage.setItem("userId", user?.userId || credentials.USERID);

      if (applino) {
        localStorage.setItem("applino", applino);
        localStorage.setItem("complaintNo", applino);
      }
      if (activityCode) {
        localStorage.setItem("activityCode", activityCode);
      }

      // Update global AuthContext state
      if (loginAdmin) {
        loginAdmin(user, token, userDetails, dept);
      }

      console.log("REDIRECT URL", redirectUrl);

      setTimeout(() => {
        const targetUrl = redirectUrl || "/dashboard";
        const hasQueryParams = targetUrl.includes("?");
        const finalUrl = applino && !targetUrl.includes("applino=")
          ? `${targetUrl}${hasQueryParams ? "&" : "?"}applino=${encodeURIComponent(applino)}`
          : targetUrl;

        console.log("➡️ Redirecting to target path:", finalUrl);
        navigate(finalUrl, { 
          state: { 
            applino, 
            activityCode, 
            user, 
            userDetails, 
            dept 
          } 
        });
      }, 500);

    } catch (err) {
      console.error("❌ Silent Login Error:", err);
      const errMsg = err.response?.data?.message || err.message || "Silent login failed.";
      setError(errMsg);
    }
  };

  useEffect(() => {
    // 1. Capture the 4 values from URL parameters (or defaults)
    const ublid = sanitize(searchParams.get("UBLID") || searchParams.get("ublid"), "2");
    const applino = sanitize(searchParams.get("APPLINO") || searchParams.get("applino"), "CMP261000001");
    const activitycode = sanitize(searchParams.get("ACTIVITYCODE") || searchParams.get("activitycode"), "CA");
    const userid = sanitize(searchParams.get("USERID") || searchParams.get("userid"), "AMCDTU");

    const detected = {
      UBLID: ublid,
      APPLINO: applino,
      ACTIVITYCODE: activitycode,
      USERID: userid,
    };

    console.log("⚡ [Silent Login] Received Parameters:", detected);

    // If both USERID and UBLID are available, execute silent login once
    if (detected.USERID && detected.UBLID && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      performSilentLogin(detected);
    }
  }, [searchParams]);

  return (
    <div className="silent-login-container">
      <div className="silent-blue-spinner"></div>
      {error && (
        <div className="silent-error-text">
          <p>{error}</p>
          <button type="button" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
};

export default SilentLogin;
