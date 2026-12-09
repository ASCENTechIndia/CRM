import { createContext, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
 const [loading, setLoading] = useState(true);

useEffect(() => {
  let timer;

  const logoutAfterTimeout = () => {
    alert("Session expired. Please login again.");
    logout();
    window.location.href = "/";
  };

  const resetTimer = () => {
    if (timer) clearTimeout(timer);

    timer = setTimeout(logoutAfterTimeout, 15 * 60 * 1000); // 15 minutes
  };

  // Events to track user activity
  const events = ["mousemove", "keydown", "click", "scroll"];

  events.forEach(event => {
    window.addEventListener(event, resetTimer);
  });

  resetTimer(); // start timer initially

  return () => {
    if (timer) clearTimeout(timer);
    events.forEach(event => {
      window.removeEventListener(event, resetTimer);
    });
  };
}, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userDetails = JSON.parse(localStorage.getItem("userDetails")); 
        if (token) {
      try {
 const decoded = jwtDecode(token);
         const isExpired = decoded.exp * 1000 < Date.now(); // exp is in seconds, Date.now() in ms
        if (isExpired) {
          console.warn("Token expired, logging out.");
          logout(); // clear localStorage and set user to null
          return;
        }
         const deptId = userDetails?.DEPTID;  // Check if deptId exists
        localStorage.setItem("deptId", deptId);        
        const userData = {
          userId: decoded.userId,
          username: localStorage.getItem("username"),
          deptId: localStorage.getItem("deptId"),
          ulbId: localStorage.getItem("ulbId"),
          collcenterid: localStorage.getItem("collcenterid"),
          lastLogin: localStorage.getItem("lastlogin"),
          lastLogout: localStorage.getItem("lastlogout"),
          prabhagName: localStorage.getItem("prabhagName"),
          prabhagID: localStorage.getItem("prabhagID"), // Fixed key
          depts : localStorage.getItem("depts"),
          designId: localStorage.getItem("designId"),
            desgName: userDetails?.DESIGNATION_NAME,
          token,
        };
        if (
          userData.userId &&
          userData.username &&
          userData.deptId &&
          userData.ulbId &&
          // userData.collcenterid &&
          userData.lastLogin &&
          userData.lastLogout &&
          // userData.prabhagName &&
          userData.prabhagID,
          userData.depts
        ) {
          setUser(userData);
        }
      } catch (error) {
        console.error("Error decoding token:", error);
         logout();
      }
    }
     setLoading(false);
  }, []);

  const loginAdmin = (userData, token,userDetails, dept) => {
    try {
      const decoded = jwtDecode(token);
      const userId = decoded.userId;
      const deptId = userDetails?.DEPTID; 
      const depts = dept;
      localStorage.setItem("username", userData.Out_UserName);
      localStorage.setItem("deptId", deptId);
      localStorage.setItem("ulbId", userData.out_OrgId);
      localStorage.setItem("collcenterid", userData.Out_Collectioncenter);
      localStorage.setItem("token", token);
      localStorage.setItem("lastlogin", userData.Out_LastLogin);
      localStorage.setItem("lastlogout", userData.Out_LastLogOut);
      localStorage.setItem("prabhagName", userData.prabhagName || "");
      localStorage.setItem("prabhagID", userData.prabhagID || ""); // Fixed key
      localStorage.setItem("userId", userData.userId);
      localStorage.setItem("depts",depts);
      localStorage.setItem("designId", userData.Out_DesigID);
      setUser({
        userId,
        username: userData.Out_UserName,
        deptId,
        ulbId: userData.out_OrgId,
        collcenterid: userData.Out_Collectioncenter,
        lastLogin: userData.Out_LastLogin,
        lastLogout: userData.Out_LastLogOut,
        prabhagName: userData.prabhagName,
        prabhagID: userData.prabhagID, // Fixed key
        depts,
        designId: userData.Out_DesigID,
        token,
      });
    } catch (error) {
      console.error("Error decoding token during login:", error);
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loginAdmin, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);