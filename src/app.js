const express = require('express');
const config = require('./config');
const qrisRoutes = require('./routes/qris');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/qris', qrisRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'QRIS Ayolinx Testing Service',
    environment: 'sandbox',
    baseUrl: config.baseUrl
  });
});

// Root
app.get('/', (req, res) => {
  res.json({
    service: 'QRIS Ayolinx Testing Service',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      test: 'GET /qris/test',
      getToken: 'POST /qris/token',
      clearToken: 'POST /qris/clear-token',
      generateQris: 'POST /qris/generate',
      callback: 'POST /qris/callback'
    },
    documentation: {
      generateQris: {
        method: 'POST',
        path: '/qris/generate',
        body: {
          amount: '(required) Nominal transaksi, contoh: "10000.00"',
          partnerReferenceNo: '(optional) Nomor referensi unik',
          currency: '(optional) Mata uang, default: IDR',
          channel: '(optional) BNC_QRIS atau NOBU_QRIS',
          validUpTo: '(optional) Waktu kadaluarsa, format: YYYY-MM-DDTHH:mm:ss+07:00',
          callbackUrl: '(optional) URL untuk notifikasi pembayaran'
        }
      }
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err);
  res.status(500).json({
    success: false,
    error: err.message
  });
});

// Start server
app.listen(config.port, () => {
  console.log('='.repeat(50));
  console.log('QRIS Ayolinx Testing Service');
  console.log('='.repeat(50));
  console.log(`Server running on port ${config.port}`);
  console.log(`Base URL: ${config.baseUrl}`);
  console.log(`QRIS Channel: ${config.qrisChannel}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  http://localhost:${config.port}/`);
  console.log(`  GET  http://localhost:${config.port}/health`);
  console.log(`  GET  http://localhost:${config.port}/qris/test`);
  console.log(`  POST http://localhost:${config.port}/qris/token`);
  console.log(`  POST http://localhost:${config.port}/qris/generate`);
  console.log(`  POST http://localhost:${config.port}/qris/callback`);
  console.log('='.repeat(50));

  // Validasi konfigurasi
  if (!config.clientKey) {
    console.warn('\n⚠️  WARNING: CLIENT_KEY belum diset di .env');
  }
  if (!config.clientSecret) {
    console.warn('⚠️  WARNING: CLIENT_SECRET belum diset di .env');
  }
  if (!config.privateKey) {
    console.warn('⚠️  WARNING: PRIVATE_KEY belum diset di .env');
  }
  console.log('');
});

module.exports = app;
