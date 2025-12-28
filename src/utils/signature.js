const crypto = require('crypto');
const moment = require('moment-timezone');
const config = require('../config');

/**
 * Generate timestamp dalam format ISO8601 dengan timezone Jakarta
 * Format: yyyy-MM-ddTHH:mm:ss+07:00
 */
function generateTimestamp() {
  return moment().tz('Asia/Jakarta').format('YYYY-MM-DDTHH:mm:ssZ');
}

/**
 * Generate X-EXTERNAL-ID yang unik (tidak boleh duplikat dalam 24 jam)
 * Max 36 karakter
 */
function generateExternalId() {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}${random}`.substring(0, 36);
}

/**
 * Generate Signature untuk Access Token B2B
 * Format: clientKey|requestTimestamp
 * Algoritma: SHA256withRSA, encode base64
 */
function generateAccessTokenSignature(timestamp) {
  const stringToSign = `${config.clientKey}|${timestamp}`;

  console.log('[Signature Access Token] String to sign:', stringToSign);

  const sign = crypto.createSign('SHA256');
  sign.update(stringToSign);
  sign.end();

  const signature = sign.sign(config.privateKey, 'base64');

  console.log('[Signature Access Token] Generated signature:', signature.substring(0, 50) + '...');

  return signature;
}

/**
 * Generate Signature untuk API Call (setelah mendapat access token)
 * Format: METHOD:URL:TOKEN:HASHED_BODY:TIMESTAMP
 * Algoritma: HMAC-SHA512, encode base64
 */
function generateApiSignature(method, url, accessToken, body, timestamp) {
  // Hash body dengan SHA256 (lowercase hex)
  const bodyString = typeof body === 'string' ? body : JSON.stringify(body);
  const hashedBody = crypto.createHash('sha256').update(bodyString).digest('hex').toLowerCase();

  // String to sign: METHOD:URL:TOKEN:HASHED_BODY:TIMESTAMP
  const stringToSign = `${method.toUpperCase()}:${url}:${accessToken}:${hashedBody}:${timestamp}`;

  console.log('[Signature API] String to sign:', stringToSign);

  // HMAC-SHA512 dengan client secret
  const signature = crypto.createHmac('sha512', config.clientSecret)
    .update(stringToSign)
    .digest('base64');

  console.log('[Signature API] Generated signature:', signature.substring(0, 50) + '...');

  return signature;
}

/**
 * Verify callback signature dari Ayolinx
 * Algoritma: SHA256withRSA dengan public key Ayolinx
 */
function verifyCallbackSignature(method, url, body, timestamp, signature, ayolinxPublicKey) {
  const bodyString = typeof body === 'string' ? body : JSON.stringify(body);
  const hashedBody = crypto.createHash('sha256').update(bodyString).digest('hex').toLowerCase();

  const stringToVerify = `${method.toUpperCase()}:${url}:${hashedBody}:${timestamp}`;

  const verify = crypto.createVerify('SHA256');
  verify.update(stringToVerify);
  verify.end();

  return verify.verify(ayolinxPublicKey, signature, 'base64');
}

module.exports = {
  generateTimestamp,
  generateExternalId,
  generateAccessTokenSignature,
  generateApiSignature,
  verifyCallbackSignature
};
