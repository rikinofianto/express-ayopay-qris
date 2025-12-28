const express = require('express');
const router = express.Router();
const { generateQris, generateReferenceNo } = require('../services/qrisService');
const { getAccessToken, clearToken } = require('../services/authService');

/**
 * GET /qris/test
 * Test endpoint untuk mengecek apakah service berjalan
 */
router.get('/test', (req, res) => {
  res.json({
    status: 'ok',
    message: 'QRIS Service is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /qris/token
 * Test endpoint untuk mendapatkan access token
 */
router.post('/token', async (req, res) => {
  try {
    const { forceRefresh = false } = req.body;
    const token = await getAccessToken(forceRefresh);

    res.json({
      success: true,
      message: 'Access token obtained successfully',
      token: token.substring(0, 10) + '...' // Tampilkan sebagian saja untuk keamanan
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.response?.data || error.message
    });
  }
});

/**
 * POST /qris/clear-token
 * Clear cached token
 */
router.post('/clear-token', (req, res) => {
  clearToken();
  res.json({
    success: true,
    message: 'Token cache cleared'
  });
});

/**
 * POST /qris/generate
 * Generate QRIS code
 *
 * Body:
 * - amount (required): Nominal transaksi dalam string (contoh: "10000.00")
 * - partnerReferenceNo (optional): Nomor referensi, akan di-generate jika tidak ada
 * - currency (optional): Mata uang, default "IDR"
 * - channel (optional): Channel QRIS (BNC_QRIS atau NOBU_QRIS)
 * - validUpTo (optional): Waktu kadaluarsa QR
 * - callbackUrl (optional): URL untuk notifikasi pembayaran
 */
router.post('/generate', async (req, res) => {
  try {
    const {
      amount,
      partnerReferenceNo,
      currency,
      channel,
      validUpTo,
      callbackUrl,
      subMerchantId,
      shopId
    } = req.body;

    // Validasi amount
    if (!amount) {
      return res.status(400).json({
        success: false,
        error: 'amount is required'
      });
    }

    // Generate reference number jika tidak disediakan
    const refNo = partnerReferenceNo || generateReferenceNo();

    const result = await generateQris({
      partnerReferenceNo: refNo,
      amount: String(amount),
      currency,
      channel,
      validUpTo,
      callbackUrl,
      subMerchantId,
      shopId
    });

    if (result.success) {
      res.json({
        success: true,
        message: 'QRIS generated successfully',
        data: {
          qrContent: result.data.qrContent,
          qrUrl: result.data.qrUrl,
          partnerReferenceNo: result.data.partnerReferenceNo,
          expiredDate: result.data.expiredDate,
          responseCode: result.data.responseCode,
          responseMessage: result.data.responseMessage
        },
        requestInfo: result.requestInfo
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error,
        requestInfo: result.requestInfo
      });
    }
  } catch (error) {
    console.error('[Route] Error generating QRIS:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /qris/callback
 * Endpoint untuk menerima callback dari Ayolinx
 * Ini akan dipanggil oleh Ayolinx ketika pembayaran berhasil
 */
router.post('/callback', (req, res) => {
  console.log('[Callback] Received callback from Ayolinx');
  console.log('[Callback] Headers:', JSON.stringify(req.headers, null, 2));
  console.log('[Callback] Body:', JSON.stringify(req.body, null, 2));

  // TODO: Verifikasi signature callback
  // TODO: Update status transaksi di database

  // Kirim response sukses ke Ayolinx
  res.json({
    responseCode: '2005500',
    responseMessage: 'Successful'
  });
});

module.exports = router;
