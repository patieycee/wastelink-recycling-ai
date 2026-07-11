const graphVersion = process.env.WHATSAPP_GRAPH_VERSION ?? "v23.0";
const mode = process.env.WHATSAPP_MODE ?? "mock";
const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

function canSendLive() {
  return mode === "live" && Boolean(accessToken) && Boolean(phoneNumberId);
}

async function sendWhatsAppPayload(payload) {
  if (!canSendLive()) {
    console.log("[mock whatsapp send]", JSON.stringify(payload, null, 2));
    return {
      mode: "mock",
      sent: true,
      payload
    };
  }

  const response = await fetch(
    `https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    }
  );

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(`WhatsApp send failed: ${response.status} ${JSON.stringify(body)}`);
  }

  return {
    mode: "live",
    sent: true,
    response: body
  };
}

export async function sendWhatsAppText(to, body) {
  return sendWhatsAppPayload({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: {
      preview_url: false,
      body
    }
  });
}

export async function sendWhatsAppButtons(to, body, buttons) {
  return sendWhatsAppPayload({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: body },
      action: {
        buttons: buttons.slice(0, 3).map((button) => ({
          type: "reply",
          reply: {
            id: button.id,
            title: button.title.slice(0, 20)
          }
        }))
      }
    }
  });
}
