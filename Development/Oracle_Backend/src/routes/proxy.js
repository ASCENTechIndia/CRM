const express = require("express");
const CryptoJS = require("crypto-js");
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const router = express.Router();

const API_SECRET = "your-secret-key";
const BASE_API_URL = "http://localhost:5000/";
// const BASE_API_URL = "http://localhost:5000/";

function decryptPayload(encryptedText) {
  const bytes = CryptoJS.AES.decrypt(encryptedText, API_SECRET);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
}

function encryptPayload(data) {
  const jsonString = JSON.stringify(data);
  return CryptoJS.AES.encrypt(jsonString, API_SECRET).toString();
}

router.post("/:encodedEndpoint", async (req, res) => {
  try {
    const endpoint = Buffer.from(req.params.encodedEndpoint, "base64").toString("utf-8");
    console.log("➡️ endpoint:", endpoint);

    const { payload } = req.body;

    let decryptedData;
    try {
      decryptedData = decryptPayload(payload);
      console.log("🔓 decryptedData:", decryptedData);
    } catch (e) {
      console.error("❌ Error in decryptPayload:", e.message);
      return res.status(400).json({ error: "Invalid payload encryption" });
    }
    console.log(BASE_API_URL + endpoint)
    const response = await fetch(BASE_API_URL + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(decryptedData),
    });

    let result;
    try {
      result = await response.json();
      console.log("✅ response result:", result);
    } catch (e) {
      console.error("❌ Error parsing JSON from response:", e.message);
      return res.status(502).json({ error: "Invalid JSON from target API" });
    }

    const encryptedResult = encryptPayload(result);
    res.json({ payload: encryptedResult });

  } catch (err) {
    console.error("🔥 General Error:", err.message);
    res.status(500).json({ error: "Decryption or proxy error" });
  }
});

router.get("/:encodedEndpoint", async (req, res) => {
  try {
    const endpoint = Buffer.from(req.params.encodedEndpoint, "base64").toString("utf-8");
    const { payload } = req.query;
    const decryptedParams = decryptPayload(payload);

    const queryString = new URLSearchParams(decryptedParams).toString();
    const response = await fetch(`${BASE_API_URL}${endpoint}?${queryString}`);
    const result = await response.json();
    const encryptedResult = encryptPayload(result);
    res.json({ payload: encryptedResult });
  } catch (err) {
    res.status(500).json({ error: "Decryption or proxy error" });
  }
});

module.exports = router;
