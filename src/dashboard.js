export function renderDashboard() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>WasteLink Chatbot Backend Mock</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f4f7f3;
        --panel: #ffffff;
        --ink: #17231d;
        --muted: #637066;
        --line: #dce5dc;
        --primary: #126b46;
        --primary-strong: #0a4e33;
        --gold: #c78a1f;
        --shadow: 0 20px 60px rgba(23, 35, 29, 0.14);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        background:
          linear-gradient(120deg, rgba(18, 107, 70, 0.08), rgba(199, 138, 31, 0.08)),
          var(--bg);
        color: var(--ink);
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      button, input { font: inherit; }
      button { cursor: pointer; }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .app-shell {
        width: min(1180px, calc(100vw - 32px));
        min-height: calc(100vh - 32px);
        margin: 16px auto;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 360px;
        gap: 16px;
      }
      .conversation-panel, .dashboard-panel {
        background: rgba(255, 255, 255, 0.92);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
      }
      .conversation-panel {
        min-height: calc(100vh - 32px);
        display: grid;
        grid-template-rows: auto auto 1fr auto;
      }
      .chat-header {
        min-height: 88px;
        padding: 18px 20px;
        display: grid;
        grid-template-columns: 48px 1fr auto;
        align-items: center;
        gap: 14px;
        border-bottom: 1px solid var(--line);
      }
      .brand-mark {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        background: var(--primary);
        color: #fff;
        border-radius: 8px;
        font-weight: 800;
        font-size: 22px;
      }
      .eyebrow {
        margin: 0 0 4px;
        color: var(--muted);
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0;
      }
      h1, h2 { margin: 0; letter-spacing: 0; }
      h1 { font-size: 24px; line-height: 32px; }
      h2 { font-size: 18px; line-height: 26px; }
      .status-pill {
        min-height: 36px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 0 12px;
        border: 1px solid rgba(18, 107, 70, 0.25);
        color: var(--primary-strong);
        background: rgba(18, 107, 70, 0.08);
        border-radius: 999px;
        font-size: 14px;
        font-weight: 700;
      }
      .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #1fb56b;
      }
      .language-row {
        padding: 12px 20px;
        display: flex;
        gap: 8px;
        border-bottom: 1px solid var(--line);
        overflow-x: auto;
      }
      .chip, .quick-actions button {
        min-height: 40px;
        padding: 0 14px;
        border: 1px solid var(--line);
        background: #fff;
        color: var(--ink);
        border-radius: 8px;
        font-weight: 700;
      }
      .chip.is-active {
        background: var(--primary);
        color: #fff;
        border-color: var(--primary);
      }
      #garbageInput { display: none; }
      .chat-log {
        padding: 22px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
        background:
          linear-gradient(rgba(255, 255, 255, 0.78), rgba(255, 255, 255, 0.78)),
          repeating-linear-gradient(135deg, transparent 0 12px, rgba(18, 107, 70, 0.035) 12px 13px);
      }
      .message {
        display: flex;
        align-items: flex-end;
        gap: 8px;
      }
      .message.user { justify-content: flex-end; }
      .bubble {
        width: fit-content;
        max-width: min(620px, 78%);
        padding: 12px 14px;
        border-radius: 8px;
        background: #fff;
        border: 1px solid var(--line);
        box-shadow: 0 8px 22px rgba(23, 35, 29, 0.07);
        line-height: 24px;
        white-space: pre-wrap;
      }
      .message.user .bubble {
        background: var(--primary);
        color: #fff;
        border-color: var(--primary);
      }
      .message.system .bubble {
        background: #fff8eb;
        border-color: rgba(199, 138, 31, 0.35);
      }
      .message-actions {
        margin-top: 10px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .message-actions button {
        min-height: 36px;
        border: 1px solid rgba(18, 107, 70, 0.3);
        background: rgba(18, 107, 70, 0.08);
        color: var(--primary-strong);
        border-radius: 8px;
        padding: 0 12px;
        font-weight: 700;
      }
      .composer {
        padding: 14px;
        display: grid;
        grid-template-columns: 44px minmax(0, 1fr) 44px;
        gap: 10px;
        border-top: 1px solid var(--line);
        background: #fff;
      }
      .upload-button, .send-button {
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
        border-radius: 8px;
        border: 0;
        background: var(--primary);
        color: #fff;
        font-size: 26px;
        line-height: 1;
      }
      .upload-button {
        background: #eef4ef;
        color: var(--primary);
        border: 1px solid rgba(18, 107, 70, 0.2);
      }
      .send-button { font-size: 34px; }
      #messageInput {
        width: 100%;
        min-height: 44px;
        border: 1px solid var(--line);
        border-radius: 8px;
        padding: 0 14px;
        outline: none;
      }
      #messageInput:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(18, 107, 70, 0.12);
      }
      .dashboard-panel {
        min-height: calc(100vh - 32px);
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .summary-band {
        padding: 18px;
        background: var(--ink);
        color: #fff;
        border-radius: 8px;
      }
      .summary-band .eyebrow, .summary-band p { color: rgba(255, 255, 255, 0.78); }
      .summary-band p {
        margin: 8px 0 0;
        line-height: 22px;
      }
      .amount {
        font-size: 40px;
        line-height: 48px;
        font-weight: 800;
      }
      .metric-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .metric-grid article {
        min-height: 92px;
        padding: 14px;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: #fff;
      }
      .metric-label {
        display: block;
        color: var(--muted);
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        margin-bottom: 8px;
      }
      .metric-grid strong {
        display: block;
        font-size: 18px;
        line-height: 24px;
      }
      .timeline {
        padding: 16px;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: #fff;
      }
      .timeline ol {
        list-style: none;
        padding: 0;
        margin: 14px 0 0;
        display: grid;
        gap: 10px;
      }
      .timeline li {
        min-height: 34px;
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--muted);
      }
      .timeline li::before {
        content: "";
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid var(--line);
        background: #fff;
      }
      .timeline li.is-done {
        color: var(--primary-strong);
        font-weight: 700;
      }
      .timeline li.is-done::before {
        border-color: var(--primary);
        background: var(--primary);
      }
      .timeline li.is-current {
        color: var(--gold);
        font-weight: 800;
      }
      .timeline li.is-current::before {
        border-color: var(--gold);
        background: #fff8eb;
      }
      .quick-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-top: auto;
      }
      .debug-box {
        max-height: 150px;
        overflow: auto;
        margin: 0;
        padding: 10px;
        border-radius: 8px;
        background: #101914;
        color: #dff5e8;
        font-size: 12px;
        line-height: 18px;
      }
      @media (max-width: 900px) {
        .app-shell { grid-template-columns: 1fr; }
        .conversation-panel, .dashboard-panel { min-height: auto; }
        .conversation-panel { height: calc(100vh - 32px); }
      }
      @media (max-width: 560px) {
        .app-shell {
          width: 100%;
          min-height: 100vh;
          margin: 0;
          gap: 0;
        }
        .conversation-panel, .dashboard-panel {
          border-left: 0;
          border-right: 0;
          box-shadow: none;
        }
        .chat-header { grid-template-columns: 44px 1fr; }
        .status-pill {
          grid-column: 1 / -1;
          justify-self: start;
        }
        .bubble { max-width: 92%; }
        .metric-grid, .quick-actions { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main class="app-shell">
      <section class="conversation-panel" aria-label="WasteLink chatbot">
        <header class="chat-header">
          <div class="brand-mark" aria-hidden="true">W</div>
          <div>
            <p class="eyebrow">WasteLink WhatsApp mock</p>
            <h1>Recycle through chat</h1>
          </div>
          <div class="status-pill">
            <span class="status-dot" aria-hidden="true"></span>
            <span id="modeLabel">Mock mode</span>
          </div>
        </header>

        <div class="language-row" aria-label="Language selector">
          <button class="chip is-active" type="button" data-language="en">English</button>
          <button class="chip" type="button" data-language="sn">Shona</button>
          <button class="chip" type="button" data-language="nd">Ndebele</button>
          <button class="chip" type="button" id="phoneChip">263771234567</button>
        </div>

        <div id="chatLog" class="chat-log" aria-live="polite"></div>

        <form id="composer" class="composer" autocomplete="off">
          <button class="upload-button" type="button" id="photoButton" title="Simulate waste photo">
            <span aria-hidden="true">+</span>
            <span class="sr-only">Simulate waste photo</span>
          </button>
          <input id="garbageInput" type="file" accept="image/*" />
          <input id="messageInput" type="text" placeholder="Type a WhatsApp message" aria-label="Message" />
          <button class="send-button" type="submit" title="Send message">
            <span aria-hidden="true">&rsaquo;</span>
            <span class="sr-only">Send message</span>
          </button>
        </form>
      </section>

      <aside class="dashboard-panel" aria-label="Pickup summary">
        <section class="summary-band">
          <p class="eyebrow">Current estimate</p>
          <div class="amount" id="estimateAmount">$0.00</div>
          <p id="estimateDescription">Send a garbage photo to begin backend analysis.</p>
        </section>

        <section class="metric-grid">
          <article>
            <span class="metric-label">Material</span>
            <strong id="materialValue">Waiting</strong>
          </article>
          <article>
            <span class="metric-label">Grade</span>
            <strong id="gradeValue">-</strong>
          </article>
          <article>
            <span class="metric-label">Weight</span>
            <strong id="weightValue">-</strong>
          </article>
          <article>
            <span class="metric-label">Pickup</span>
            <strong id="pickupValue">Not set</strong>
          </article>
        </section>

        <section class="metric-grid" aria-label="Wallet balance">
          <article>
            <span class="metric-label">Wallet pending</span>
            <strong id="walletPendingValue">$0.00</strong>
          </article>
          <article>
            <span class="metric-label">Wallet available</span>
            <strong id="walletAvailableValue">$0.00</strong>
          </article>
        </section>

        <section class="timeline" aria-label="Recycling progress">
          <h2>Progress</h2>
          <ol id="timelineList">
            <li class="is-current">Send photo</li>
            <li>AI estimate</li>
            <li>Schedule pickup</li>
            <li>Collector assigned</li>
            <li>Payment tracked</li>
          </ol>
        </section>

        <section class="quick-actions" aria-label="Quick actions">
          <button type="button" data-action="estimate">Demo estimate</button>
          <button type="button" data-action="schedule">Schedule pickup</button>
          <button type="button" data-action="location">Share location</button>
          <button type="button" data-action="wallet">Wallet status</button>
          <button type="button" data-action="confirm">Confirm pickup (collector)</button>
          <button type="button" data-action="cashout">Cash out available</button>
        </section>

        <pre class="debug-box" id="debugBox">Backend state will appear here.</pre>
      </aside>
    </main>

    <template id="messageTemplate">
      <article class="message">
        <div class="bubble"></div>
      </article>
    </template>

    <script>
      const phone = "263771234567";
      let selectedLanguage = "en";
      const chatLog = document.querySelector("#chatLog");
      const template = document.querySelector("#messageTemplate");
      const messageInput = document.querySelector("#messageInput");
      const garbageInput = document.querySelector("#garbageInput");
      const debugBox = document.querySelector("#debugBox");

      function addMessage(role, text, actions) {
        const node = template.content.firstElementChild.cloneNode(true);
        node.classList.add(role);
        const bubble = node.querySelector(".bubble");
        bubble.textContent = text;

        if (actions && actions.length) {
          const row = document.createElement("div");
          row.className = "message-actions";
          actions.forEach(function(action) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = action.label;
            button.addEventListener("click", action.onClick);
            row.appendChild(button);
          });
          bubble.appendChild(row);
        }

        chatLog.appendChild(node);
        chatLog.scrollTop = chatLog.scrollHeight;
      }

      async function postJson(url, body) {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const json = await response.json();
        if (!response.ok) throw new Error(JSON.stringify(json, null, 2));
        return json;
      }

      async function getJson(url) {
        const response = await fetch(url);
        const json = await response.json();
        if (!response.ok) throw new Error(JSON.stringify(json, null, 2));
        return json;
      }

      function extractReply(result) {
        const payload = result && result.result && result.result.payload ? result.result.payload : result.payload;
        if (!payload) return "Backend handled the event.";
        if (payload.type === "text") return payload.text.body;
        if (payload.type === "interactive") return payload.interactive.body.text;
        return JSON.stringify(payload, null, 2);
      }

      function extractActions(result) {
        const payload = result && result.result && result.result.payload ? result.result.payload : result.payload;
        const buttons = payload && payload.interactive && payload.interactive.action
          ? payload.interactive.action.buttons
          : [];
        return buttons.map(function(button) {
          return {
            label: button.reply.title,
            onClick: function() {
              sendInteractive(button.reply.id, button.reply.title);
            }
          };
        });
      }

      function formatUiEstimate(conversation) {
        if (!conversation || !conversation.estimate) return null;
        const estimate = conversation.estimate;
        const languageName = conversation.languageName || "English";
        return [
          "Backend analysis (" + languageName + ")",
          "",
          "Material: " + estimate.material,
          "Grade: " + estimate.grade,
          "Estimated weight: " + estimate.weightKg + " kg",
          "Estimated earnings: $" + estimate.amountUsd.toFixed(2),
          "Confidence: " + Math.round(estimate.confidence * 100) + "%"
        ].join("\\n");
      }

      async function simulate(body, userText) {
        if (userText) addMessage("user", userText);
        try {
          const result = await postJson("/api/dev/simulate", body);
          const conversation = await refreshState();
          const buttonId = body.interactive && body.interactive.button_reply
            ? body.interactive.button_reply.id
            : "";
          if (body.type === "image" || buttonId === "demo_estimate") {
            const estimateText = formatUiEstimate(conversation);
            if (estimateText) addMessage("assistant", estimateText);
          }
          addMessage("assistant", extractReply(result), extractActions(result));
        } catch (error) {
          addMessage("system", error.message);
        }
      }

      async function sendText(text) {
        await simulate({ from: phone, type: "text", text: text }, text);
      }

      async function sendPhoto() {
        garbageInput.click();
      }

      async function sendGarbageFile(file) {
        if (!file) return;
        await simulate(
          {
            from: phone,
            type: "image",
            image: {
              id: "garbage-" + Date.now() + "-" + file.name,
              fileName: file.name,
              mimeType: file.type || "image/jpeg",
              byteSize: file.size,
              language: selectedLanguage
            }
          },
          "Garbage photo sent: " + file.name
        );
      }

      async function sendInteractive(id, title) {
        await simulate(
          { from: phone, type: "interactive", interactive: { button_reply: { id: id, title: title } } },
          title
        );
      }

      async function setLanguage(language, label) {
        selectedLanguage = language;
        document.querySelectorAll("[data-language]").forEach(function(button) {
          button.classList.toggle("is-active", button.dataset.language === language);
        });
        await sendInteractive("lang_" + language, label);
      }

      async function confirmPickupSim() {
        const conversation = await refreshState();
        if (!conversation || !conversation.pickup) {
          addMessage("system", "No pickup to confirm yet. Schedule a pickup first.");
          return;
        }
        try {
          await postJson("/api/dev/confirm-pickup", { pickupId: conversation.pickup.id });
          addMessage("system", "Collector confirmed pickup " + conversation.pickup.id + ". Funds moved to available balance.");
          await refreshState();
        } catch (error) {
          addMessage("system", error.message);
        }
      }

      async function cashOut() {
        const conversation = await refreshState();
        const available = conversation && conversation.wallet ? conversation.wallet.availableUsd : 0;
        if (!available) {
          addMessage("system", "No available balance to cash out yet.");
          return;
        }
        try {
          await postJson("/api/dev/payout", { phone: phone, amountUsd: available });
          addMessage("system", "Cashed out $" + available.toFixed(2) + ".");
          await refreshState();
        } catch (error) {
          addMessage("system", error.message);
        }
      }

      async function sendLocation() {
        await simulate(
          {
            from: phone,
            type: "location",
            location: { latitude: -17.8216, longitude: 31.0492, name: "Harare CBD" }
          },
          "Shared location: Harare CBD"
        );
      }

      function updateTimeline(index) {
        Array.from(document.querySelectorAll("#timelineList li")).forEach(function(item, itemIndex) {
          item.classList.toggle("is-done", itemIndex < index);
          item.classList.toggle("is-current", itemIndex === index);
        });
      }

      function updateSummary(conversation) {
        const estimate = conversation && conversation.estimate;
        const pickup = conversation && conversation.pickup;
        document.querySelector("#estimateAmount").textContent = estimate ? "$" + estimate.amountUsd.toFixed(2) : "$0.00";
        document.querySelector("#estimateDescription").textContent = pickup
          ? "Pickup assigned. Payment will be tracked after confirmation."
          : estimate
            ? "Estimated earnings before collector verification."
            : "Send a garbage photo to begin backend analysis.";
        document.querySelector("#materialValue").textContent = estimate ? estimate.material : "Waiting";
        document.querySelector("#gradeValue").textContent = estimate ? estimate.grade : "-";
        document.querySelector("#weightValue").textContent = estimate ? estimate.weightKg + " kg" : "-";
        document.querySelector("#pickupValue").textContent = pickup ? pickup.status : "Not set";

        const wallet = conversation && conversation.wallet;
        document.querySelector("#walletPendingValue").textContent = wallet ? "$" + wallet.pendingUsd.toFixed(2) : "$0.00";
        document.querySelector("#walletAvailableValue").textContent = wallet ? "$" + wallet.availableUsd.toFixed(2) : "$0.00";

        if (pickup && pickup.status === "CONFIRMED") updateTimeline(4);
        else if (pickup) updateTimeline(3);
        else if (estimate) updateTimeline(1);
        else updateTimeline(0);
      }

      async function refreshState() {
        const health = await getJson("/health");
        const conversations = await getJson("/api/dev/conversations");
        const conversation = conversations.find(function(item) { return item.phone === phone; });
        document.querySelector("#modeLabel").textContent = health.whatsappMode + " mode";
        debugBox.textContent = JSON.stringify(conversation || conversations, null, 2);
        if (conversation && conversation.language) {
          selectedLanguage = conversation.language;
          document.querySelectorAll("[data-language]").forEach(function(button) {
            button.classList.toggle("is-active", button.dataset.language === selectedLanguage);
          });
        }
        updateSummary(conversation);
        return conversation;
      }

      document.querySelector("#composer").addEventListener("submit", function(event) {
        event.preventDefault();
        const text = messageInput.value.trim();
        if (!text) return;
        messageInput.value = "";
        sendText(text);
      });

      document.querySelector("#photoButton").addEventListener("click", sendPhoto);
      garbageInput.addEventListener("change", function(event) {
        const file = event.target.files && event.target.files[0];
        sendGarbageFile(file);
        garbageInput.value = "";
      });

      document.querySelectorAll("[data-language]").forEach(function(button) {
        button.addEventListener("click", function() {
          setLanguage(button.dataset.language, button.textContent);
        });
      });

      document.querySelectorAll("[data-action]").forEach(function(button) {
        button.addEventListener("click", function() {
          const action = button.dataset.action;
          if (action === "estimate") sendInteractive("demo_estimate", "Demo estimate");
          if (action === "schedule") sendInteractive("schedule_pickup", "Schedule pickup");
          if (action === "location") sendLocation();
          if (action === "wallet") sendInteractive("wallet_status", "Wallet");
          if (action === "confirm") confirmPickupSim();
          if (action === "cashout") cashOut();
        });
      });

      addMessage("assistant", "Hi, I am WasteLink. This page looks like the chatbot, but it is powered by the backend mock WhatsApp endpoints.", [
        { label: "Demo estimate", onClick: function() { sendInteractive("demo_estimate", "Demo estimate"); } },
        { label: "Send photo", onClick: sendPhoto },
        { label: "Wallet", onClick: function() { sendInteractive("wallet_status", "Wallet"); } }
      ]);
      refreshState().catch(function(error) { addMessage("system", error.message); });
    </script>
  </body>
</html>`;
}
