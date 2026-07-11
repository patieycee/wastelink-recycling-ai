# WasteLink WhatsApp Backend

This is a working WhatsApp Cloud API webhook backend for the WasteLink chatbot. It receives WhatsApp messages, handles text, images, buttons, and locations, runs mock waste analysis, persists conversations and pickups to SQLite, tracks a real wallet ledger (pending → available → paid out), and replies through WhatsApp Cloud API when live credentials are configured.

State survives server restarts because it's stored in a local SQLite file (`better-sqlite3`), not in memory.

## Run Locally

```bash
cd wastelink-whatsapp-backend
npm install
node src/server.js
```

The server starts on:

```text
http://localhost:8787
```

## Endpoints

```text
GET  /health
GET  /api/whatsapp/webhook
POST /api/whatsapp/webhook
POST /api/dev/simulate
GET  /api/dev/conversations
GET  /api/wallet?phone=...
POST /api/dev/confirm-pickup
POST /api/dev/payout
```

## WhatsApp Setup

1. Create a Meta Developer app.
2. Add WhatsApp Business Platform / Cloud API.
3. Copy the phone number ID and access token.
4. Set these environment variables:

```text
WHATSAPP_MODE=live
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_VERIFY_TOKEN=your-secret-verify-token
```

5. Expose the server publicly with HTTPS, for example using ngrok:

```bash
ngrok http 8787
```

6. In Meta's WhatsApp webhook settings, use:

```text
Callback URL: https://your-ngrok-url.ngrok-free.app/api/whatsapp/webhook
Verify token: the same WHATSAPP_VERIFY_TOKEN value
```

7. Subscribe to WhatsApp message events.

## Local Simulation

You can test without WhatsApp by sending a fake inbound message:

```bash
curl -X POST http://localhost:8787/api/dev/simulate \
  -H "Content-Type: application/json" \
  -d "{\"from\":\"263771234567\",\"type\":\"text\",\"text\":\"hi\"}"
```

Simulate a waste photo:

```bash
curl -X POST http://localhost:8787/api/dev/simulate \
  -H "Content-Type: application/json" \
  -d "{\"from\":\"263771234567\",\"type\":\"image\",\"image\":{\"id\":\"demo-media-id\"}}"
```

Simulate shared location:

```bash
curl -X POST http://localhost:8787/api/dev/simulate \
  -H "Content-Type: application/json" \
  -d "{\"from\":\"263771234567\",\"type\":\"location\",\"location\":{\"latitude\":-17.8216,\"longitude\":31.0492,\"name\":\"Harare CBD\"}}"
```

## Wallet Ledger

Every pickup that has an estimate attached opens a `pending` wallet transaction for the estimated amount. A collector confirming the pickup moves that transaction to `available` (optionally adjusting the amount if the load was re-graded on collection). Cashing out moves `available` funds to `paid_out`. The balance shown to a user is always computed live from the transaction table, not a cached number.

Simulate the full earn → confirm → cash-out cycle:

```bash
# 1. Get a demo estimate
curl -X POST http://localhost:8787/api/dev/simulate \
  -H "Content-Type: application/json" \
  -d "{\"from\":\"263771234567\",\"type\":\"interactive\",\"interactive\":{\"button_reply\":{\"id\":\"demo_estimate\"}}}"

# 2. Schedule a pickup (opens a pending wallet transaction)
curl -X POST http://localhost:8787/api/dev/simulate \
  -H "Content-Type: application/json" \
  -d "{\"from\":\"263771234567\",\"type\":\"location\",\"location\":{\"latitude\":-17.8216,\"longitude\":31.0492,\"name\":\"Harare CBD\"}}"

# 3. Check the wallet (should show a pending balance)
curl "http://localhost:8787/api/wallet?phone=263771234567"

# 4. Simulate the collector confirming the pickup (moves pending -> available)
#    Use the pickup id returned from /api/dev/conversations
curl -X POST http://localhost:8787/api/dev/confirm-pickup \
  -H "Content-Type: application/json" \
  -d "{\"pickupId\":\"PKU-...\"}"

# 5. Cash out the available balance
curl -X POST http://localhost:8787/api/dev/payout \
  -H "Content-Type: application/json" \
  -d "{\"from\":\"263771234567\",\"phone\":\"263771234567\",\"amountUsd\":3.5}"
```

The dashboard's "Confirm pickup (collector)" and "Cash out available" buttons do the same thing without curl.

## Production Notes

This is intentionally ready for the next integration step. Conversations, pickups, and the wallet ledger now persist to SQLite, but before production launch: move to PostgreSQL for concurrent write safety, add Redis-backed queues, validate Meta webhook signatures, store media in object storage, connect the mock AI function to the real WasteLink computer vision service, and replace the single hardcoded collector ("Tawanda") with real collector matching by location and material.

