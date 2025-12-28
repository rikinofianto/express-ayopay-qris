# QRIS Ayolinx Testing Service

Simulasi testing untuk service generate QRIS menggunakan API Ayolinx (Sandbox Environment).

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Generate RSA Key Pair

```bash
# Generate private key
openssl genpkey -algorithm RSA -out private_key.pem -pkeyopt rsa_keygen_bits:2048

# Generate public key dari private key
openssl rsa -pubout -in private_key.pem -out public_key.pem
```

Upload `public_key.pem` ke Dashboard Merchant Ayolinx.

### 3. Konfigurasi Environment

Copy `.env.example` ke `.env` dan isi dengan credentials:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
BASE_URL=https://sandbox.ayolinx.id
CLIENT_KEY=CKSandbox-xxxxx-xxxx-xxxx-xxxx
CLIENT_SECRET=your-client-secret
PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEv...\n-----END PRIVATE KEY-----
QRIS_CHANNEL=BNC_QRIS
PORT=3000
```

Untuk mengkonversi private key ke format single line:

```bash
cat private_key.pem | tr '\n' '~' | sed 's/~/\\n/g'
```

### 4. Jalankan Server

```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

## API Endpoints

### Health Check

```bash
GET /health
```

### Test Connection

```bash
GET /qris/test
```

### Get Access Token

```bash
POST /qris/token

# Body (optional)
{
  "forceRefresh": true
}
```

### Clear Token Cache

```bash
POST /qris/clear-token
```

### Generate QRIS

```bash
POST /qris/generate

# Body
{
  "amount": "10000.00",
  "partnerReferenceNo": "TRX-123456",    // optional, auto-generate jika kosong
  "currency": "IDR",                      // optional, default: IDR
  "channel": "BNC_QRIS",                  // optional, default dari .env
  "validUpTo": "2024-12-31T23:59:59+07:00", // optional
  "callbackUrl": "https://your-domain.com/callback" // optional
}
```

### Callback (untuk menerima notifikasi dari Ayolinx)

```bash
POST /qris/callback
```

## Contoh Penggunaan dengan cURL

### Generate QRIS

```bash
curl -X POST http://localhost:3000/qris/generate \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "10000.00"
  }'
```

### Response Sukses

```json
{
  "success": true,
  "message": "QRIS generated successfully",
  "data": {
    "qrContent": "00020101021226...",
    "qrUrl": "https://...",
    "partnerReferenceNo": "TRX-123456",
    "expiredDate": "1704067199",
    "responseCode": "2005500",
    "responseMessage": "Successful"
  },
  "requestInfo": {
    "partnerReferenceNo": "TRX-123456",
    "externalId": "1234567890abc",
    "timestamp": "2024-01-01T12:00:00+07:00"
  }
}
```

## Dokumentasi Referensi

- [Introduction](https://doc.ayolinx.id/doc-5855282)
- [Header Parameters](https://doc.ayolinx.id/doc-5864734)
- [Signature Generation Rules](https://doc.ayolinx.id/doc-5866155)
- [Access Token B2B](https://doc.ayolinx.id/api-299371530)
- [Generate QRIS](https://doc.ayolinx.id/api-255569328)
