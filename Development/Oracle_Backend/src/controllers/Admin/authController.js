const oracledb = require("oracledb");
const { getConnection } = require("../../../src/config/database");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken"); // Import JWT
const encrypt = require("../../middleware/authMiddleware");
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const logDir = path.join(__dirname, '../../../logs');
const jwksRsa = require("jwks-rsa");
const { expressjwt: jwtMiddleware } = require("express-jwt");

const JWT_SECRET = process.env.JWT_SECRET;
const {
  AUTH0_DOMAIN,
  AUTH0_CLIENT_ID,
  AUTH0_CLIENT_SECRET,
  AUTH0_AUDIENCE, AUTH0_REALM
} = process.env;
const getWardID = async (zoneID) => {
  let connection;
  try {
    connection = await getConnection();
    const query =
      "SELECT num_zone_wardid FROM PROP.aoms_zone_mas WHERE num_zone_id = :zoneID";
    const result = await connection.execute(query, [zoneID], {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    if (result.rows.length > 0) {
      return result.rows[0].NUM_ZONE_WARDID;
    }
    return null;
  } catch (error) {
    console.error("Error fetching Ward ID:", error);
    return null;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
};

// Login Function
const login = async (req, res) => {
  const { in_UserId, in_password } = req.body;
  console.log(req.body);
  try {
    const connection = await getConnection();
    const password_final = encrypt.encryptPassword(in_password);
    console.log("Sending Parameters to Oracle:", { in_UserId, password_final });

    const bindParams = {
      IN_USERID: in_UserId,
      IN_PASSWORD: password_final,
      IN_MACADDR: "00-14-22-01-23-45",
      IN_IPADDR: "192.168.1.100",
      IN_HOSTNAME: "localhost",
      IN_SOURCE: "WEB",
      IN_DEPTID: "10",

      OUT_USERNAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_USERID: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_LASTLOGIN: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_LASTLOGOUT: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_CORPORATION: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_CORPORATIONADDRESS: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_RECEIPTOFFICENAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_CHALANOFFICENAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_PRABHAGNAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_PRABHAGID: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_DESIGID: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_USERTYPE: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_COLLECTIONCENTER: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_MOBILENO: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_OTPVALIDATE: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_ERRORCODE: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_ERRORMSG: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_ORGID: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_FORCEFULLPASSCHAGE: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
    };

    console.log("Calling Oracle Stored Procedure...");
    const result = await connection.execute(
      `BEGIN admins.aoma_login_fetch(
        :IN_USERID, :IN_PASSWORD, :IN_MACADDR, :IN_IPADDR, :IN_HOSTNAME, :IN_SOURCE, :IN_DEPTID,
        :OUT_USERNAME, :OUT_USERID, :OUT_LASTLOGIN, :OUT_LASTLOGOUT, :OUT_CORPORATION, :OUT_CORPORATIONADDRESS,
        :OUT_RECEIPTOFFICENAME, :OUT_CHALANOFFICENAME, :OUT_PRABHAGNAME, :OUT_PRABHAGID, :OUT_DESIGID, :OUT_USERTYPE,
        :OUT_COLLECTIONCENTER, :OUT_MOBILENO, :OUT_OTPVALIDATE, :OUT_ERRORCODE, :OUT_ERRORMSG, :OUT_ORGID, :OUT_FORCEFULLPASSCHAGE
      ); END;`,
      bindParams
    );

    await connection.close();
    console.log("Oracle Response:", result.outBinds);

    if (result.outBinds.OUT_ERRORCODE !== 9999) {
      return res.status(401).json({ message: result.outBinds.OUT_ERRORMSG });
    }

    // Fetch the Ward ID
    const wardID = await getWardID(result.outBinds.OUT_PRABHAGID);

    const userData = {
      Out_UserName: result.outBinds.OUT_USERNAME,
      userId: result.outBinds.OUT_USERID,
      Out_LastLogin: result.outBinds.OUT_LASTLOGIN,
      Out_LastLogOut: result.outBinds.OUT_LASTLOGOUT,
      corporation: result.outBinds.OUT_CORPORATION,
      corporationAddress: result.outBinds.OUT_CORPORATIONADDRESS,
      receiptOfficeName: result.outBinds.OUT_RECEIPTOFFICENAME,
      chalanOfficeName: result.outBinds.OUT_CHALANOFFICENAME,
      prabhagName: result.outBinds.OUT_PRABHAGNAME,
      prabhagID: result.outBinds.OUT_PRABHAGID,
      acccounttype: 10,
      userType: result.outBinds.OUT_USERTYPE,
      Out_Collectioncenter: wardID, // Assign Ward ID to Collection Center
      mobileNo: result.outBinds.OUT_MOBILENO,
      otpValidate: result.outBinds.OUT_OTPVALIDATE,
      errorCode: result.outBinds.OUT_ERRORCODE,
      errorMsg: result.outBinds.OUT_ERRORMSG,
      out_OrgId: result.outBinds.OUT_ORGID,
      forceFullPassChange: result.outBinds.OUT_FORCEFULLPASSCHAGE,
      Out_DesigID:result.outBinds.OUT_DESIGID
    };

    console.log("Storing Data in LocalStorage:", {
      ulbId: userData.out_OrgId,
      deptId: bindParams.IN_DEPTID,
      userId: userData.userId,
      prabhagName: userData.prabhagName,
      callcenterId: userData.Out_Collectioncenter, // Corrected callcenter ID
    });

    // Local storage data
    const localStorageData = {
      ulbId: userData.out_OrgId,
      deptId: bindParams.IN_DEPTID,
      userId: userData.userId,
      prabhagName: userData.prabhagName,
      callcenterId: userData.Out_Collectioncenter,
      DESIGID: userData.Out_DesigID // Ensure callcenterId is stored
    };

    // Generate JWT Token
    const token = jwt.sign(
      {
        userId: userData.userId,
        userName: userData.Out_UserName,
        userType: userData.userType,
        orgId: userData.out_OrgId,
      },
      JWT_SECRET,
      { expiresIn: "1h" } // Token expires in 1 hour
    );

    console.log("JWT Token Generated:", token);

    // Send response with token and data for localStorage
    return res.status(200).json({
      token,
      user: userData,
      localStorageData, // Send this so frontend can store it
    });
  } catch (err) {
    console.error("Server Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


const authLogin = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) return res.status(400).json({ error: "Username and password required" });

  try {
    const response = await axios.post(`https://${AUTH0_DOMAIN}/oauth/token`, {
      grant_type: "http://auth0.com/oauth/grant-type/password-realm",
      username,
      password,
      realm: AUTH0_REALM,
      client_id: AUTH0_CLIENT_ID,
      client_secret: AUTH0_CLIENT_SECRET,
      audience: AUTH0_AUDIENCE,
      scope: "openid profile email offline_access"
    });

    const { access_token, refresh_token } = response.data;

    const connection = await getConnection();
    const password_final = encrypt.encryptPassword(password);
    console.log("Sending Parameters to Oracle:", { username, password });

     const bindParams = {
      IN_USERID: username,
      IN_PASSWORD: password_final,
      IN_MACADDR: "00-14-22-01-23-45",
      IN_IPADDR: "192.168.1.100",
      IN_HOSTNAME: "localhost",
      IN_SOURCE: "WEB",
      IN_DEPTID: "10",

      OUT_USERNAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_USERID: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_LASTLOGIN: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_LASTLOGOUT: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_CORPORATION: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_CORPORATIONADDRESS: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_RECEIPTOFFICENAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_CHALANOFFICENAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_PRABHAGNAME: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_PRABHAGID: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_DESIGID: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_USERTYPE: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_COLLECTIONCENTER: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_MOBILENO: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_OTPVALIDATE: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_ERRORCODE: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_ERRORMSG: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
      OUT_ORGID: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_FORCEFULLPASSCHAGE: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 255,
      },
    };

    console.log("Calling Oracle Stored Procedure...");
    const result = await connection.execute(
      `BEGIN admins.aoma_login_fetch(
        :IN_USERID, :IN_PASSWORD, :IN_MACADDR, :IN_IPADDR, :IN_HOSTNAME, :IN_SOURCE, :IN_DEPTID,
        :OUT_USERNAME, :OUT_USERID, :OUT_LASTLOGIN, :OUT_LASTLOGOUT, :OUT_CORPORATION, :OUT_CORPORATIONADDRESS,
        :OUT_RECEIPTOFFICENAME, :OUT_CHALANOFFICENAME, :OUT_PRABHAGNAME, :OUT_PRABHAGID, :OUT_DESIGID, :OUT_USERTYPE,
        :OUT_COLLECTIONCENTER, :OUT_MOBILENO, :OUT_OTPVALIDATE, :OUT_ERRORCODE, :OUT_ERRORMSG, :OUT_ORGID, :OUT_FORCEFULLPASSCHAGE
      ); END;`,
      bindParams
    );

    await connection.close();
    console.log("Oracle Response:", result.outBinds);

    if (result.outBinds.OUT_ERRORCODE !== 9999) {
      return res.status(401).json({ message: result.outBinds.OUT_ERRORMSG });
    }

    // Fetch the Ward ID
    const wardID = await getWardID(result.outBinds.OUT_PRABHAGID);

    const userData = {
      Out_UserName: result.outBinds.OUT_USERNAME,
      userId: result.outBinds.OUT_USERID,
      Out_LastLogin: result.outBinds.OUT_LASTLOGIN,
      Out_LastLogOut: result.outBinds.OUT_LASTLOGOUT,
      corporation: result.outBinds.OUT_CORPORATION,
      corporationAddress: result.outBinds.OUT_CORPORATIONADDRESS,
      receiptOfficeName: result.outBinds.OUT_RECEIPTOFFICENAME,
      chalanOfficeName: result.outBinds.OUT_CHALANOFFICENAME,
      prabhagName: result.outBinds.OUT_PRABHAGNAME,
      prabhagID: result.outBinds.OUT_PRABHAGID,
      acccounttype: 10,
      userType: result.outBinds.OUT_USERTYPE,
      Out_Collectioncenter: wardID, // Assign Ward ID to Collection Center
      mobileNo: result.outBinds.OUT_MOBILENO,
      otpValidate: result.outBinds.OUT_OTPVALIDATE,
      errorCode: result.outBinds.OUT_ERRORCODE,
      errorMsg: result.outBinds.OUT_ERRORMSG,
      out_OrgId: result.outBinds.OUT_ORGID,
      forceFullPassChange: result.outBinds.OUT_FORCEFULLPASSCHAGE,
      Out_DesigID:result.outBinds.OUT_DESIGID
    };

    console.log("Storing Data in LocalStorage:", {
      ulbId: userData.out_OrgId,
      deptId: bindParams.IN_DEPTID,
      userId: userData.userId,
      prabhagName: userData.prabhagName,
      callcenterId: userData.Out_Collectioncenter, // Corrected callcenter ID
    });

    // Local storage data
    const localStorageData = {
      ulbId: userData.out_OrgId,
      deptId: bindParams.IN_DEPTID,
      userId: userData.userId,
      prabhagName: userData.prabhagName,
      callcenterId: userData.Out_Collectioncenter,
      DESIGID: userData.Out_DesigID // Ensure callcenterId is stored
    };

    // Generate JWT Token
   
    res.cookie("access_token", access_token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      domain: ".nagarkaryavalinewuat.com",
      maxAge: 15 * 60 * 1000
    });

    res.cookie("refresh_token", refresh_token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      domain: ".nagarkaryavalinewuat.com",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });
 const token = jwt.sign(
      {
        userId: userData.userId,
        userName: userData.Out_UserName,
        userType: userData.userType,
        orgId: userData.out_OrgId,
      },
      JWT_SECRET,
      { expiresIn: "1h" } // Token expires in 1 hour
    );

    console.log("JWT Token Generated:", token);

    // Send response with token and data for localStorage
    return res.status(200).json({
        message: "Logged in successfully",
      token,
      user: userData,
      localStorageData, // Send this so frontend can store it
    });
   
  } catch (err) {
    console.error("Auth0 login error:", err.response?.data || err.message);
    res.status(401).json({
  error: "Login failed",
  details: err.response?.data || err.message || err
});

  }
};

// ⛩️ Middleware: verify access_token from cookies
const checkJwt = jwtMiddleware({
  secret: jwksRsa.expressJwtSecret({
    jwksUri: `https://${AUTH0_DOMAIN}/.well-known/jwks.json`,
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 5
  }),
  audience: AUTH0_AUDIENCE,
  issuer: `https://${AUTH0_DOMAIN}/`,
  algorithms: ["RS256"],
  getToken: req => req.cookies.access_token
});

// ✅ GET /api/me — return decoded Auth0 user info
const getMe = (req, res) => {
  res.json({ user: req.auth });
};

// 🔁 POST /api/refresh — refresh access_token using refresh_token
const refreshToken = async (req, res) => {
  const refresh_token = req.cookies.refresh_token;
  if (!refresh_token) return res.status(401).json({ error: "No refresh token" });

  try {
    const response = await axios.post(`https://${AUTH0_DOMAIN}/oauth/token`, {
      grant_type: "refresh_token",
      client_id: AUTH0_CLIENT_ID,
      client_secret: AUTH0_CLIENT_SECRET,
      refresh_token
    });

    res.cookie("access_token", response.data.access_token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      domain: ".nagarkaryavalinewuat.com",
      maxAge: 15 * 60 * 1000
    });

    res.json({ message: "Access token refreshed" });
  } catch (err) {
    console.error("Token refresh failed:", err.response?.data || err.message);
    res.status(401).json({ error: "Refresh token failed" });
  }
};

// 🚪 POST /api/logout — clear cookies
const logout = (req, res) => {
  res.clearCookie("access_token", { domain: ".nagarkaryavalinewuat.com" });
  res.clearCookie("refresh_token", { domain: ".nagarkaryavalinewuat.com" });
  res.status(200).json({ message: "Logged out" });
};


// ⚡ POST /CRM-silent-auth — authenticate user, execute login procedure and resolve redirect URL
const silentAuthProcess = async (req, res) => {
  let { UBLID, APPLINO, ACTIVITYCODE, USERID } = req.body;
  
  UBLID = UBLID || "2";
  USERID = USERID || "AMCDTU";
  ACTIVITYCODE = ACTIVITYCODE || "CA";

  let cleanAppliNo = String(APPLINO || "").trim();
  if (!cleanAppliNo || cleanAppliNo.includes("[Silent Login]") || cleanAppliNo.includes("Received Parameters")) {
    cleanAppliNo = "CMP261000001";
  }
  APPLINO = cleanAppliNo;

  console.log("⚡ Starting Silent Auth Process for:", { UBLID, APPLINO, ACTIVITYCODE, USERID });

  if (!USERID || !UBLID) {
    return res.status(400).json({ 
      success: false, 
      message: "USERID and UBLID are required for silent authentication" 
    });
  }

  let connection;
  try {
    connection = await getConnection();

    // 1. Fetch user password from aoma_user_def
    const queryUserPass = `
      SELECT var_user_password1 
      FROM admins.aoma_user_def 
      WHERE num_user_userid = :userId 
        AND num_user_ulbid = :ulbId
    `;

    const userPassBinds = {
      userId: String(USERID).trim(),
      ulbId: Number(UBLID)
    };

    const passResult = await connection.execute(queryUserPass, userPassBinds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (!passResult.rows || passResult.rows.length === 0) {
      console.warn("❌ User not found in aoma_user_def for:", userPassBinds);
      return res.status(404).json({
        success: false,
        message: `User '${USERID}' with ULBID '${UBLID}' not found in user definition.`
      });
    }

    const var_user_password1 = passResult.rows[0].VAR_USER_PASSWORD1;
    console.log("🔑 Password fetched successfully for user:", USERID);

    // 2. Perform Login Procedure (admins.aoma_login_fetch)
    const bindParams = {
      IN_USERID: String(USERID).trim(),
      IN_PASSWORD: var_user_password1,
      IN_MACADDR: "00-14-22-01-23-45",
      IN_IPADDR: "192.168.1.100",
      IN_HOSTNAME: "localhost",
      IN_SOURCE: "RW",
      IN_DEPTID: "10",

      OUT_USERNAME: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_USERID: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_LASTLOGIN: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_LASTLOGOUT: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_CORPORATION: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_CORPORATIONADDRESS: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_RECEIPTOFFICENAME: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_CHALANOFFICENAME: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_PRABHAGNAME: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_PRABHAGID: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_DESIGID: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_USERTYPE: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_COLLECTIONCENTER: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_MOBILENO: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_OTPVALIDATE: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_ERRORCODE: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_ERRORMSG: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
      OUT_ORGID: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      OUT_FORCEFULLPASSCHAGE: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 255 },
    };

    const loginProcResult = await connection.execute(
      `BEGIN admins.aoma_login_fetch(
        :IN_USERID, :IN_PASSWORD, :IN_MACADDR, :IN_IPADDR, :IN_HOSTNAME, :IN_SOURCE, :IN_DEPTID,
        :OUT_USERNAME, :OUT_USERID, :OUT_LASTLOGIN, :OUT_LASTLOGOUT, :OUT_CORPORATION, :OUT_CORPORATIONADDRESS,
        :OUT_RECEIPTOFFICENAME, :OUT_CHALANOFFICENAME, :OUT_PRABHAGNAME, :OUT_PRABHAGID, :OUT_DESIGID, :OUT_USERTYPE,
        :OUT_COLLECTIONCENTER, :OUT_MOBILENO, :OUT_OTPVALIDATE, :OUT_ERRORCODE, :OUT_ERRORMSG, :OUT_ORGID, :OUT_FORCEFULLPASSCHAGE
      ); END;`,
      bindParams
    );

    const outBinds = loginProcResult.outBinds;
    console.log("Login Stored Procedure ErrorCode:", outBinds.OUT_ERRORCODE);

    if (outBinds.OUT_ERRORCODE !== 9999) {
      return res.status(401).json({
        success: false,
        message: outBinds.OUT_ERRORMSG || "Silent login failed in procedure validation."
      });
    }

    // Ward ID for collection center
    const wardID = await getWardID(outBinds.OUT_PRABHAGID);

    const userData = {
      Out_UserName: outBinds.OUT_USERNAME,
      userId: outBinds.OUT_USERID,
      Out_LastLogin: outBinds.OUT_LASTLOGIN,
      Out_LastLogOut: outBinds.OUT_LASTLOGOUT,
      corporation: outBinds.OUT_CORPORATION,
      corporationAddress: outBinds.OUT_CORPORATIONADDRESS,
      receiptOfficeName: outBinds.OUT_RECEIPTOFFICENAME,
      chalanOfficeName: outBinds.OUT_CHALANOFFICENAME,
      prabhagName: outBinds.OUT_PRABHAGNAME,
      prabhagID: outBinds.OUT_PRABHAGID,
      acccounttype: 10,
      userType: outBinds.OUT_USERTYPE,
      Out_Collectioncenter: wardID,
      mobileNo: outBinds.OUT_MOBILENO,
      otpValidate: outBinds.OUT_OTPVALIDATE,
      errorCode: outBinds.OUT_ERRORCODE,
      errorMsg: outBinds.OUT_ERRORMSG,
      out_OrgId: outBinds.OUT_ORGID || Number(UBLID),
      forceFullPassChange: outBinds.OUT_FORCEFULLPASSCHAGE,
      Out_DesigID: outBinds.OUT_DESIGID
    };

    // Generate JWT Token
    const token = jwt.sign(
      {
        userId: userData.userId,
        userName: userData.Out_UserName,
        userType: userData.userType,
        orgId: userData.out_OrgId,
      },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 3. Fetch user details
    let userDetails = null;
    try {
      const userDetailsQuery = `
        SELECT 
          deptname, 
          var_user_username, 
          desigantion_name,
          deptid
        FROM 
          admins.aoma_user_def
        INNER JOIN 
          prop.vw_deptconfig 
          ON num_user_ulbid = ulbid 
          AND num_user_deptid = deptid
        INNER JOIN 
          prop.vw_desigantionconfig 
          ON num_user_ulbid = desig_ulbid 
          AND num_user_desgid = desigantion_id
        WHERE 
          num_user_userid = :userId
          AND var_user_password1 = :password
      `;

      const userDetailsResult = await connection.execute(
        userDetailsQuery,
        { userId: String(USERID).trim(), password: var_user_password1 },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      if (userDetailsResult.rows && userDetailsResult.rows.length > 0) {
        userDetails = userDetailsResult.rows[0];
      }
    } catch (uErr) {
      console.warn("Note: userDetails fetch encountered:", uErr.message);
    }

    if (!userDetails) {
      userDetails = {
        DEPTID: "10",
        DEPTNAME: "CRM",
        VAR_USER_USERNAME: userData.Out_UserName,
        DESIGNATION_NAME: ""
      };
    }

    // 4. Fetch department from CRM.aomcm_crmuserdept_det
    let dept = "";
    try {
      const deptQuery = `
        SELECT 
          RTRIM(LISTAGG(num_crmuserdept_deptid, ',') WITHIN GROUP (ORDER BY num_crmuserdept_deptid)) AS dept
        FROM 
          CRM.aomcm_crmuserdept_det
        WHERE 
          var_crmuserdept_userid = :userId 
          AND num_crmuserdept_ulbid = :ulbId
      `;

      const deptResult = await connection.execute(
        deptQuery,
        { userId: String(USERID).trim(), ulbId: Number(UBLID) },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      dept = deptResult?.rows?.[0]?.DEPT || "";
    } catch (dErr) {
      console.warn("Note: dept fetch encountered:", dErr.message);
    }

    // 5. Query ADMINS.aoma_empaccess_mas to get redirect URL
    let redirectUrl = "/dashboard";
    let rawUrl = "";

    try {
      const empAccessQuery = `
        SELECT 
          num_empaccess_id,
          var_empaccess_activitycode,
          var_empaccess_deptcode,
          var_empaccess_url 
        FROM 
          ADMINS.aoma_empaccess_mas
        WHERE 
          TRIM(var_empaccess_activitycode) = :activityCode 
          AND TRIM(var_empaccess_deptcode) = 'GRV'
      `;

      const empAccessResult = await connection.execute(
        empAccessQuery,
        { activityCode: String(ACTIVITYCODE || "").trim() },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      if (empAccessResult.rows && empAccessResult.rows.length > 0) {
        const row = empAccessResult.rows[0];
        rawUrl = row.VAR_EMPACCESS_URL || row.var_empaccess_url || "";
        console.log("🎯 Found empaccess URL for activity:", ACTIVITYCODE, "=>", rawUrl);

        if (rawUrl) {
          // Normalize URL: remove .aspx and leading ~ or ./
          let clean = rawUrl.trim();
          clean = clean.replace(/\.aspx$/i, "");
          clean = clean.replace(/^~?(\.\/)?\/?/, "/");
          redirectUrl = clean;
        }
      } else {
        console.warn("⚠️ No empaccess record found for ACTIVITYCODE:", ACTIVITYCODE, "and DEPTCODE: GRV. Using default redirect /dashboard.");
      }
    } catch (empErr) {
      console.error("Error querying aoma_empaccess_mas:", empErr);
    }

    return res.status(200).json({
      success: true,
      message: "Silent login completed successfully",
      token,
      user: userData,
      userDetails,
      dept,
      redirectUrl,
      rawUrl,
      applino: APPLINO,
      activityCode: ACTIVITYCODE,
      ublid: UBLID,
      userId: USERID
    });

  } catch (err) {
    console.error("🔥 Error in silentAuthProcess:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error during silent authentication",
      error: err.message
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
};

module.exports = { login, getWardID, authLogin, checkJwt, getMe, refreshToken, logout, silentAuthProcess };


