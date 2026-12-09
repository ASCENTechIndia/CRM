// src/services/apiService.js
import CryptoJS from 'crypto-js';

const API_SECRET = 'your-secret-key'; // Must match backend
// const BASE_API_URL = 'https://crmapi.nagarkaryavalinew.com';
const BASE_API_URL = 'http://localhost:5000';


const encryptParams = (params) => {
  const jsonString = JSON.stringify(params);
  return CryptoJS.AES.encrypt(jsonString, API_SECRET).toString();
};

const decryptResponse = (payload) => {  
  try {
    if (!payload) {
      throw new Error("Empty or undefined payload ");
    }

    const bytes = CryptoJS.AES.decrypt(payload, API_SECRET);
    const decryptedStr = bytes.toString(CryptoJS.enc.Utf8);

    if (!decryptedStr) {
      throw new Error("Decryption returned empty string");
    }

    const result = JSON.parse(decryptedStr);
    console.log("✅ Decrypted Data:", result);

    return result;
  } catch (error) {
    console.error("❌ Decryption Error:", error.message, payload);
    return null;
  }
};

const apiService = {
  post: async (endpoint, data) => {
    const encryptedData = encryptParams(data);
    console.log(`🔐 POST: ${BASE_API_URL}/proxy/${btoa(endpoint)}`);

    return fetch(`${BASE_API_URL}/proxy/${btoa(endpoint)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ payload: encryptedData })
    })
      .then(res => res.json())
      .then(response => {
        const decrypted = decryptResponse(response.payload);
        return { data: decrypted };
      });
  },

  get: async (endpoint, params = {}) => {
    const encryptedData = encryptParams(params);
    console.log(`🔐 GET: ${BASE_API_URL}/proxy/${btoa(endpoint)}`);

    return fetch(`${BASE_API_URL}/proxy/${btoa(endpoint)}?payload=${encodeURIComponent(encryptedData)}`, {
      method: 'GET'
    })
      .then(res => res.json())
      .then(response => {
        const decrypted = decryptResponse(response.payload);
        return { data: decrypted };
      });
  }
};

export default apiService;
