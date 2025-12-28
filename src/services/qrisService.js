const axios = require('axios');
const config = require('../config');
const { getAccessToken } = require('./authService');
const { generateTimestamp, generateExternalId, generateApiSignature } = require('../utils/signature');

/**
 * Generate QRIS MPM
 * Endpoint: POST /v1.0/qr/qr-mpm-generate
 *
 * @param {Object} params - Parameter untuk generate QRIS
 * @param {string} params.partnerReferenceNo - Nomor referensi transaksi unik dari merchant
 * @param {string} params.amount - Nominal transaksi (contoh: "10000.00")
 * @param {string} params.currency - Mata uang (default: "IDR")
 * @param {string} params.channel - Channel QRIS (BNC_QRIS atau NOBU_QRIS)
 * @param {string} params.validUpTo - Waktu kadaluarsa QR (optional, format: YYYY-MM-DDTHH:mm:ss+07:00)
 * @param {string} params.callbackUrl - URL untuk notifikasi pembayaran (optional)
 * @param {string} params.subMerchantId - ID sub merchant (optional)
 * @param {string} params.shopId - ID toko (optional)
 */
async function generateQris(params) {
  const {
    partnerReferenceNo,
    amount,
    currency = 'IDR',
    channel = config.qrisChannel,
    validUpTo,
    callbackUrl,
    subMerchantId,
    shopId
  } = params;

  // Validasi parameter wajib
  if (!partnerReferenceNo) {
    throw new Error('partnerReferenceNo is required');
  }
  if (!amount) {
    throw new Error('amount is required');
  }

  // Dapatkan access token
  const accessToken = await getAccessToken();

  const timestamp = generateTimestamp();
  const externalId = generateExternalId();
  const apiPath = '/v1.0/qr/qr-mpm-generate';

  // Build request body
  const body = {
    partnerReferenceNo,
    amount: {
      currency,
      value: amount
    },
    additionalInfo: {
      channel
    }
  };

  // Optional: validUpTo
  if (validUpTo) {
    body.validUpTo = validUpTo;
  }

  // Optional: callback URL
  if (callbackUrl) {
    body.urlParams = [
      {
        type: 'NOTIFICATION',
        url: callbackUrl
      }
    ];
  }

  // Optional: subMerchantId
  if (subMerchantId) {
    body.additionalInfo.subMerchantId = subMerchantId;
  }

  // Optional: shopId
  if (shopId) {
    body.additionalInfo.shopId = shopId;
  }

  // Generate signature untuk API call
  const signature = generateApiSignature('POST', apiPath, accessToken, body, timestamp);

  const headers = {
    'Content-Type': 'application/json',
    'X-TIMESTAMP': timestamp,
    'X-SIGNATURE': signature,
    'X-PARTNER-ID': config.clientKey,
    'X-EXTERNAL-ID': externalId,
    'Authorization': `Bearer ${accessToken}`
  };

  const url = `${config.baseUrl}${apiPath}`;

  console.log('[QRIS] Generating QRIS...');
  console.log('[QRIS] URL:', url);
  console.log('[QRIS] Headers:', JSON.stringify(headers, null, 2));
  console.log('[QRIS] Body:', JSON.stringify(body, null, 2));

  try {
    const response = await axios.post(url, body, { headers });

    console.log('[QRIS] Response:', JSON.stringify(response.data, null, 2));

    return {
      success: true,
      data: response.data,
      requestInfo: {
        partnerReferenceNo,
        externalId,
        timestamp
      }
    };
  } catch (error) {
    console.error('[QRIS] Error:', error.response?.data || error.message);

    return {
      success: false,
      error: error.response?.data || { message: error.message },
      requestInfo: {
        partnerReferenceNo,
        externalId,
        timestamp
      }
    };
  }
}

/**
 * Generate reference number unik
 */
function generateReferenceNo() {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 10);
  return `TRX-${timestamp}-${random}`;
}

module.exports = {
  generateQris,
  generateReferenceNo
};
