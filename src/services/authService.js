const axios = require('axios');
const config = require('../config');
const { generateTimestamp, generateAccessTokenSignature } = require('../utils/signature');

// Cache untuk access token
let cachedToken = null;
let tokenExpiry = null;

/**
 * Get Access Token B2B dari Ayolinx
 * Endpoint: POST /v1.0/access-token/b2b
 */
async function getAccessToken(forceRefresh = false) {
  // Cek apakah token masih valid (dengan buffer 5 menit)
  if (!forceRefresh && cachedToken && tokenExpiry && Date.now() < tokenExpiry - 300000) {
    console.log('[Auth] Using cached access token');
    return cachedToken;
  }

  const timestamp = generateTimestamp();
  const signature = generateAccessTokenSignature(timestamp);

  const url = `${config.baseUrl}/v1.0/access-token/b2b`;

  const headers = {
    'Content-Type': 'application/json',
    'X-TIMESTAMP': timestamp,
    'X-CLIENT-KEY': config.clientKey,
    'X-SIGNATURE': signature
  };

  const body = {
    grant_type: 'client_credentials',
    additionalInfo: {
      channel: 13,
      client_id: config.clientKey
    }
  };

  console.log('[Auth] Requesting access token...');
  console.log('[Auth] URL:', url);
  console.log('[Auth] Headers:', JSON.stringify(headers, null, 2));
  console.log('[Auth] Body:', JSON.stringify(body, null, 2));

  try {
    const response = await axios.post(url, body, { headers });

    console.log('[Auth] Response:', JSON.stringify(response.data, null, 2));

    if (response.data.responseCode === '2007300' && response.data.accessToken) {
      cachedToken = response.data.accessToken;
      // Set expiry berdasarkan expiresIn (dalam detik)
      const expiresIn = parseInt(response.data.expiresIn) || 3600;
      tokenExpiry = Date.now() + (expiresIn * 1000);

      console.log('[Auth] Access token obtained successfully');
      console.log('[Auth] Token expires in:', expiresIn, 'seconds');

      return cachedToken;
    }

    throw new Error(`Failed to get access token: ${response.data.responseMessage}`);
  } catch (error) {
    console.error('[Auth] Error getting access token:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Clear cached token
 */
function clearToken() {
  cachedToken = null;
  tokenExpiry = null;
  console.log('[Auth] Token cache cleared');
}

module.exports = {
  getAccessToken,
  clearToken
};
