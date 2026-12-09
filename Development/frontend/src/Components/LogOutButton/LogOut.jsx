import React from "react";
import "./LogOut.css";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../Context/LanguageProvider";
import Cookies from "js-cookie";
import { useAuth } from "../../Context/AuthContext";
import axios from "axios";

const LogOut = () => {
  const navigate = useNavigate(); // ✅ valid use of hook
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const { translate } = useLanguage();
  const { user, setUser, logout  } = useAuth();

 const handleLogout = async () => {
  const userId = user?.userId;
  const ipAddress = "192.168.1.1"; // optional

  const requestBody = {
    in_UserId: userId,
    in_ipaddr: ipAddress,
    in_source: "web",
  };

  try {
    const response = await axios.post(`${API_BASE_URL}/api/logout`, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.status === 200) {
      // Clear everything
      localStorage.clear();
      sessionStorage.clear();
     logout(); // ✅ use the one from context
          setUser(null); // ✅ clear auth context
        navigate("/", { replace: true });
    }
  } catch (error) {
    console.error("Logout error", error);
  }
};


  return (
    <div
      className="d-flex justify-content-center justify-content-lg-end p-1 logout-wrapper"
    >
      <button
        className="logout-button btn btn-sm" onClick={handleLogout}
        style={{ backgroundColor: "#F25019", color: "white" }}
      >
        {translate("Log Out")}
      </button>
    </div>
  );
};

export default LogOut;
