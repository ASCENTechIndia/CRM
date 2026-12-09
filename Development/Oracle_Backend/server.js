const express = require("express");
const cors = require("cors");
const db = require("./src/config/database.js"); // Import database connection

const routes = require("./src/routes/index.js");
const session = require("express-session");
const fs = require("fs");
const path = require("path");
const app = express();

const proxyRouter = require("./src/routes/proxy.js");

const cookieParser = require("cookie-parser");
const NODE_ENV = process.env.NODE_ENV || "development";
const IS_PROD = NODE_ENV === "production";

const SESSION_SECRET = process.env.SESSION_SECRET || "your_secret_key";

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use(cookieParser());

// Middleware
app.use(
  cors({
    origin: [/\.nagarkaryavalinew\.com$/, "http://localhost:5173"],
    credentials: true,
  }),
);
app.use(express.json());

// // Increase body size limits for JSON and URL-encoded data
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.post("/silent-login", (req, res) => {
  try {
    const { UBLID, APPLINO, ACTIVITYCODE, USERID } = req.body;

    console.log("Received form data:", req.body);

    // Validate required fields
    if (!UBLID || !APPLINO || !ACTIVITYCODE || !USERID) {
      return res.status(400).json({
        success: false,
        message: "Required parameters are missing",
      });
    }

    // Redirect to React frontend
    const params = new URLSearchParams({
      UBLID,
      APPLINO,
      ACTIVITYCODE,
      USERID,
    });

    return res.redirect(
      303,
      `https://crm.nagarkaryavalinewuat.com/silent-login?${params.toString()}`,
    );
  } catch (error) {
    console.error("Silent login error:", error);

    return res.status(500).json({
      success: false,
      message: "Silent login failed",
    });
  }
});

// 🟢 Move session middleware BEFORE routes
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      secure: IS_PROD, // Set true in production (HTTPS)
      sameSite: "Strict",
      domain: ".nagarkaryavalinew.com", // Shared domain for all modules
      maxAge: 60 * 60 * 1000,
    },
  }),
);

app.use("/proxy", proxyRouter);
app.use("/", routes);

// Initialize DB Connection
db.initialize()
  .then(() => {
    console.log("Oracle DB Connection Pool Initialized");

    // Start the server after DB initialization
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database Initialization Failed:", err);
    process.exit(1); // Exit if DB fails to initialize
  });
