import CryptoJS from "crypto-js";

const EncryptionKey = "AS23N7E2H4V717DEAS23N7E2H4V717DE";

export const encryptPassword = (password) => {
  try {
    console.log("encryptPassword function is called with:", password); // Debugging
    const key = CryptoJS.enc.Utf8.parse(EncryptionKey);
    const encrypted = CryptoJS.TripleDES.encrypt(password, key, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    });

    return encrypted.toString();
  } catch (error) {
    console.error("Encryption error:", error);
    return null;
  }
};

console.log("Encryption module loaded"); // Debugging

export const decrypt = (encryptedText) => {
  try {
    const key = CryptoJS.enc.Utf8.parse(EncryptionKey);
    const decrypted = CryptoJS.TripleDES.decrypt(encryptedText, key, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    });

    const result = decrypted.toString(CryptoJS.enc.Utf8);
    return result;
  } catch (error) {
    console.error("Decryption error:", error);
    return null;
  }
};
