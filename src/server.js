import { createServer } from "node:http";
import { URL } from "node:url";
import { handleIncomingMessage, getConversations } from "./wastelink-bot.js";
import { renderDashboard } from "./dashboard.js";
import { getWalletSummary, confirmPickup, payout } from "./db.js";

const port = Number(process.env.PORT ?? 8787);
const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN ?? "wastelink-dev-token";

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization"
  });
  response.end(JSON.stringify(payload, null, 2));
}

function sendText(response, statusCode, text) {
  response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(text);
}

function sendHtml(response, statusCode, html) {
  response.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
  response.end(html);
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  return JSON.parse(raw);
}

function extractWhatsAppMessages(payload) {
  const entries = payload.entry ?? [];
  const messages = [];

  for (const entry of entries) {
    for (const change of entry.changes ?? []) {
      const value = change.value ?? {};
      const phoneNumberId = value.metadata?.phone_number_id;
      for (const message of value.messages ?? []) {
        messages.push({
          phoneNumberId,
          from: message.from,
          id: message.id,
          timestamp: message.timestamp,
          type: message.type,
          text: message.text,
          image: message.image,
          interactive: message.interactive,
          location: message.location,
          contacts: value.contacts ?? []
        });
      }
    }
  }

  return messages;
}

async function handleWebhookVerification(request, response, url) {
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === verifyToken && challenge) {
    sendText(response, 200, challenge);
    return;
  }

  sendJson(response, 403, {
    error: "WEBHOOK_VERIFICATION_FAILED",
    message: "The verify token did not match."
  });
}

async function handleWebhookEvent(request, response) {
  try {
    const payload = await readJsonBody(request);
    const messages = extractWhatsAppMessages(payload);
    const results = [];

    for (const message of messages) {
      results.push(await handleIncomingMessage(message));
    }

    sendJson(response, 200, {
      ok: true,
      receivedMessages: messages.length,
      results
    });
  } catch (error) {
    sendJson(response, 400, {
      error: "INVALID_WEBHOOK_PAYLOAD",
      message: error instanceof Error ? error.message : "Unknown parsing error"
    });
  }
}

async function handleSimulation(request, response) {
  try {
    const body = await readJsonBody(request);
    const message = {
      from: body.from ?? "263771234567",
      id: `dev-${Date.now()}`,
      timestamp: String(Math.floor(Date.now() / 1000)),
      type: body.type ?? "text",
      text: body.text ? { body: body.text } : body.textObject,
      image: body.image,
      interactive: body.interactive,
      location: body.location
    };
    const result = await handleIncomingMessage(message);
    sendJson(response, 200, { ok: true, result });
  } catch (error) {
    sendJson(response, 400, {
      error: "SIMULATION_FAILED",
      message: error instanceof Error ? error.message : "Unknown simulation error"
    });
  }
}

async function handleWalletSummary(request, response, url) {
  const phone = url.searchParams.get("phone");
  if (!phone) {
    sendJson(response, 400, { error: "MISSING_PHONE", message: "Provide ?phone=..." });
    return;
  }
  sendJson(response, 200, getWalletSummary(phone));
}

async function handleConfirmPickup(request, response) {
  try {
    const body = await readJsonBody(request);
    if (!body.pickupId) {
      sendJson(response, 400, { error: "MISSING_PICKUP_ID", message: "Provide pickupId." });
      return;
    }
    const result = confirmPickup(body.pickupId, {
      adjustedAmountUsd: body.adjustedAmountUsd
    });
    sendJson(response, 200, { ok: true, ...result });
  } catch (error) {
    sendJson(response, 400, {
      error: "CONFIRM_PICKUP_FAILED",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

async function handlePayout(request, response) {
  try {
    const body = await readJsonBody(request);
    if (!body.phone || !body.amountUsd) {
      sendJson(response, 400, {
        error: "MISSING_FIELDS",
        message: "Provide phone and amountUsd."
      });
      return;
    }
    const wallet = payout(body.phone, Number(body.amountUsd));
    sendJson(response, 200, { ok: true, wallet });
  } catch (error) {
    sendJson(response, 400, {
      error: "PAYOUT_FAILED",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

  if (request.method === "OPTIONS") {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "GET" && url.pathname === "/") {
    sendHtml(response, 200, renderDashboard());
    return;
  }

  if (request.method === "GET" && url.pathname === "/health") {
    sendJson(response, 200, {
      ok: true,
      service: "wastelink-whatsapp-backend",
      whatsappMode: process.env.WHATSAPP_MODE ?? "mock"
    });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/whatsapp/webhook") {
    await handleWebhookVerification(request, response, url);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/whatsapp/webhook") {
    await handleWebhookEvent(request, response);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/dev/simulate") {
    await handleSimulation(request, response);
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/dev/conversations") {
    sendJson(response, 200, getConversations());
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/wallet") {
    await handleWalletSummary(request, response, url);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/dev/confirm-pickup") {
    await handleConfirmPickup(request, response);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/dev/payout") {
    await handlePayout(request, response);
    return;
  }

  sendJson(response, 404, {
    error: "NOT_FOUND",
    message: `${request.method} ${url.pathname} is not available.`
  });
});

server.listen(port, () => {
  console.log(`WasteLink WhatsApp backend listening on http://localhost:${port}`);
  console.log(`Webhook URL: http://localhost:${port}/api/whatsapp/webhook`);
});
