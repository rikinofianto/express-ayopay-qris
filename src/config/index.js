const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Fungsi untuk load private key
function loadPrivateKey() {
  // Opsi 1: Load dari file .pem jika ada
  const pemPath = path.join(process.cwd(), 'private_key.pem');
  if (fs.existsSync(pemPath)) {
    console.log('[Config] Loading private key from file: private_key.pem');
    return fs.readFileSync(pemPath, 'utf8');
  }

  // Opsi 2: Load dari environment variable
  if (process.env.PRIVATE_KEY) {
    console.log('[Config] Loading private key from environment variable');
    // Handle escaped newlines
    return process.env.PRIVATE_KEY.replace(/\\n/g, '\n');
  }

  console.warn('[Config] WARNING: Private key not found!');
  return null;
}

module.exports = {
  baseUrl: process.env.BASE_URL || 'https://sandbox.ayolinx.id',
  clientKey: process.env.CLIENT_KEY,
  clientSecret: process.env.CLIENT_SECRET,
  privateKey: loadPrivateKey(),
  qrisChannel: process.env.QRIS_CHANNEL || 'BNC_QRIS',
  port: process.env.PORT || 3000
};
