const CryptoJS = require('crypto-js');

const EncryptionKey = 'AS23N7E2H4V717DEAS23N7E2H4V717DE';

function encryptUid(uid) {
  const key = CryptoJS.enc.Utf8.parse(EncryptionKey);
  const encrypted = CryptoJS.TripleDES.encrypt(uid.toString(), key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
}

function decryptUid(encrypted) {
  const key = CryptoJS.enc.Utf8.parse(EncryptionKey);
  const decrypted = CryptoJS.TripleDES.decrypt(encrypted, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
}

const args = process.argv.slice(2);
const uid = args[0] || '2';
const encrypted = encryptUid(uid);
console.log('UID:', uid);
console.log('Encrypted UID:', encrypted);
console.log('Decrypted back:', decryptUid(encrypted));
