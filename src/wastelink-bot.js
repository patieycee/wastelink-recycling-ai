import {
  sendWhatsAppButtons,
  sendWhatsAppText
} from "./whatsapp-client.js";
import {
  getOrCreateConversation,
  saveConversation,
  appendMessage,
  savePickup,
  addWalletTransaction,
  getWalletSummary,
  listConversations
} from "./db.js";

const languageNames = {
  en: "English",
  sn: "Shona",
  nd: "Ndebele"
};

const copy = {
  en: {
    greeting:
      "Hi, I am WasteLink. Send a photo of recyclable waste and I will estimate material, grade, weight, earnings, and help schedule pickup.",
    languageSet: "Language changed to English.",
    estimateTitle: "WasteLink AI estimate",
    material: "Material",
    grade: "Grade",
    weight: "Estimated weight",
    earnings: "Estimated earnings",
    confidence: "Confidence",
    confirmation: "This estimate will be confirmed by the collector at pickup.",
    scheduleQuestion: "Would you like to schedule a pickup?",
    readyQuestion: "Ready to schedule pickup?",
    shareLocation: "Please share your pickup location in WhatsApp, or send your address as text.",
    pickupScheduled: "Pickup scheduled.",
    window: "Window",
    collector: "Collector",
    status: "Status",
    walletCredit: "Your wallet will be credited after collector confirmation.",
    pickupAddress: "Pickup scheduled for",
    assigned: "Collector Tawanda is assigned for tomorrow 08:00-12:00.",
    tips: "To improve your payout: keep items dry, separate materials, remove food residue, and pack similar items together.",
    wallet: "Wallet status: $3.50 pending from the latest estimate. Funds move to available balance after pickup confirmation.",
    support: "Support is ready. Send a short description of the issue and the operations team will follow up.",
    fallback: "I can estimate recyclable waste from a photo, schedule pickup, check wallet status, or connect support.",
    uploaded: "I received your garbage photo and sent it to the WasteLink analyzer.",
    walletTitle: "WasteLink wallet",
    walletPending: "Pending (awaiting collector confirmation)",
    walletAvailable: "Available (ready to cash out)",
    walletPaidOut: "Already cashed out",
    walletEmpty: "No wallet activity yet. Send a photo or try a demo estimate to get started.",
    buttons: {
      demo: "Demo estimate",
      wallet: "Wallet",
      support: "Support",
      schedule: "Schedule pickup",
      tips: "Improve grade"
    }
  },
  sn: {
    greeting:
      "Mhoro, ndiri WasteLink. Tumira mufananidzo wemarara anogona kudzokororwa, ndobva ndafungidzira mhando, grade, huremu, mari, uye pickup.",
    languageSet: "Mutauro wachinjwa kuva Shona.",
    estimateTitle: "Fungidziro yeWasteLink AI",
    material: "Rudzi",
    grade: "Grade",
    weight: "Huremu hunofungidzirwa",
    earnings: "Mari inofungidzirwa",
    confidence: "Kuvimba",
    confirmation: "Fungidziro iyi ichasimbiswa necollector paanotora.",
    scheduleQuestion: "Unoda kuronga pickup here?",
    readyQuestion: "Wagadzirira kuronga pickup here?",
    shareLocation: "Govera nzvimbo yako muWhatsApp, kana kutumira address yako semashoko.",
    pickupScheduled: "Pickup yarongwa.",
    window: "Nguva",
    collector: "Collector",
    status: "Status",
    walletCredit: "Wallet yako ichawedzerwa mushure mekunge collector asimbisa.",
    pickupAddress: "Pickup yarongwa pa",
    assigned: "Collector Tawanda apihwa basa mangwana 08:00-12:00.",
    tips: "Kuti uwedzere mari: chengeta zvinhu zvakaoma, patsanura mhando, bvisa chikafu, uye isa zvakafanana pamwe chete.",
    wallet: "Wallet status: $3.50 iri pending kubva pafungidziro yazvino. Mari ichawanikwa mushure mepickup confirmation.",
    support: "Support yagadzirira. Tumira dambudziko rako muchidimbu kuti team ikubatsire.",
    fallback: "Ndinogona kufungidzira marara kubva pamufananidzo, kuronga pickup, kuona wallet, kana kukubatanidza nesupport.",
    uploaded: "Ndagamuchira mufananidzo wemarara uye ndautumira kuWasteLink analyzer.",
    walletTitle: "Wallet yeWasteLink",
    walletPending: "Pending (ichimirira kusimbiswa necollector)",
    walletAvailable: "Iripo (yagadzirira kubviswa)",
    walletPaidOut: "Yatobviswa kare",
    walletEmpty: "Hapana chiitiko che wallet parizvino. Tumira mufananidzo kana kuedza demo estimate.",
    buttons: {
      demo: "Demo estimate",
      wallet: "Wallet",
      support: "Support",
      schedule: "Schedule pickup",
      tips: "Improve grade"
    }
  },
  nd: {
    greeting:
      "Sawubona, nginguWasteLink. Thumela isithombe segarbage engaphinda isetshenziswe, ngilinganisele uhlobo, grade, isisindo, imali, lokuthathwa.",
    languageSet: "Ulimi selutshintshelwe kuNdebele.",
    estimateTitle: "Umlinganiselo weWasteLink AI",
    material: "Uhlobo",
    grade: "Grade",
    weight: "Isisindo esilinganiselweyo",
    earnings: "Imali elinganiselweyo",
    confidence: "Ukuthembeka",
    confirmation: "Umlinganiselo lo uzaqinisekiswa ngumqoqi ngesikhathi sokuthatha.",
    scheduleQuestion: "Ufuna ukuhlela ukuthathwa yini?",
    readyQuestion: "Sihlele ukuthathwa yini?",
    shareLocation: "Yabelana ngendawo yakho kuWhatsApp, kumbe uthumele i-address.",
    pickupScheduled: "Ukuthathwa sekuhleliwe.",
    window: "Isikhathi",
    collector: "Umqoqi",
    status: "Status",
    walletCredit: "I-wallet yakho izafakwa imali ngemva kokuqinisekiswa ngumqoqi.",
    pickupAddress: "Ukuthathwa kuhlelwe e",
    assigned: "UTawanda nguye ozathatha kusasa 08:00-12:00.",
    tips: "Ukuze uthole imali engcono: gcina izinto zomile, zehlukanise, susa ukudla okusele, ubeke okufanayo ndawonye.",
    wallet: "Wallet status: $3.50 pending kusukela kumlinganiselo wokugcina. Imali izatholakala ngemva kokuqinisekiswa.",
    support: "Support ikhona. Thumela kafitshane okwenzakeleyo ukuze iqembu likusize.",
    fallback: "Ngingalinganisela garbage ngesithombe, ngihlele pickup, ngihlole wallet, kumbe ngikuxhumanise le support.",
    uploaded: "Ngisitholile isithombe se-garbage, ngasithumela kuWasteLink analyzer.",
    walletTitle: "I-wallet yeWasteLink",
    walletPending: "Kulindwe (kulindwe ukuqinisekiswa ngumqoqi)",
    walletAvailable: "Ikhona (isilungele ukukhitshwa)",
    walletPaidOut: "Isikhitshiwe",
    walletEmpty: "Akukho okwenzakeleyo kwe-wallet okwamanje. Thumela isithombe kumbe uzame i-demo estimate.",
    buttons: {
      demo: "Demo estimate",
      wallet: "Wallet",
      support: "Support",
      schedule: "Schedule pickup",
      tips: "Improve grade"
    }
  }
};

const analyses = [
  {
    material: "PET bottles",
    grade: "B",
    weightKg: 2.4,
    amountUsd: 3.5,
    confidence: 0.86,
    advice: {
      en: "Remove liquid, keep bottles dry, and pack them in one sack.",
      sn: "Bvisa mvura, chengeta mabhodhoro akaoma, woaisa mubhegi rimwe.",
      nd: "Khupha amanzi, gcina amabhodhlela omile, uwafake esakeni elilodwa."
    }
  },
  {
    material: "Aluminum cans",
    grade: "A",
    weightKg: 1.1,
    amountUsd: 4.25,
    confidence: 0.91,
    advice: {
      en: "These look clean. Keep cans separate from plastic until pickup.",
      sn: "Izvi zvinoita zvakachena. Patsanura macan kubva kuplastic kusvika pickup.",
      nd: "Lokhu kubukeka kuhlanzekile. Gcina ama-can ehlukene leplastic kuze kuthathwe."
    }
  },
  {
    material: "Cardboard",
    grade: "B",
    weightKg: 5.8,
    amountUsd: 2.9,
    confidence: 0.82,
    advice: {
      en: "Flatten boxes and remove oily or wet cardboard.",
      sn: "Dzvanya mabhokisi, bvisa cardboard ine mafuta kana yakanyorova.",
      nd: "Camba amabhokisi, ususe cardboard ele-oil kumbe emanzi."
    }
  }
];

function getConversation(phone) {
  return getOrCreateConversation(phone);
}

function persistConversation(conversation) {
  saveConversation(conversation);
  return conversation;
}

function t(conversation) {
  return copy[conversation.language] ?? copy.en;
}

function remember(conversation, direction, message) {
  appendMessage(conversation.phone, direction, message);
}

function formatWalletSummary(summary, conversation) {
  const text = t(conversation);
  if (!summary.transactions.length) {
    return `${text.walletTitle}\n\n${text.walletEmpty}`;
  }
  const lines = [text.walletTitle, ""];
  lines.push(`${text.walletPending}: $${summary.pendingUsd.toFixed(2)}`);
  lines.push(`${text.walletAvailable}: $${summary.availableUsd.toFixed(2)}`);
  if (summary.paidOutUsd > 0) {
    lines.push(`${text.walletPaidOut}: $${summary.paidOutUsd.toFixed(2)}`);
  }
  return lines.join("\n");
}

function chooseAnalysis(seedText = "") {
  const seed = [...seedText].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return analyses[seed % analyses.length];
}

function formatEstimate(analysis, conversation) {
  const text = t(conversation);
  return [
    text.estimateTitle,
    "",
    `${text.material}: ${analysis.material}`,
    `${text.grade}: ${analysis.grade}`,
    `${text.weight}: ${analysis.weightKg} kg`,
    `${text.earnings}: $${analysis.amountUsd.toFixed(2)}`,
    `${text.confidence}: ${Math.round(analysis.confidence * 100)}%`,
    "",
    analysis.advice[conversation.language] ?? analysis.advice.en,
    "",
    text.confirmation
  ].join("\n");
}

async function replyText(to, text, conversation) {
  remember(conversation, "out", text);
  return sendWhatsAppText(to, text);
}

async function replyButtons(to, text, buttons, conversation) {
  remember(conversation, "out", `${text} ${buttons.map((button) => `[${button.title}]`).join(" ")}`);
  return sendWhatsAppButtons(to, text, buttons);
}

function standardButtons(conversation) {
  const text = t(conversation);
  return [
    { id: "demo_estimate", title: text.buttons.demo },
    { id: "wallet_status", title: text.buttons.wallet },
    { id: "support", title: text.buttons.support }
  ];
}

async function handleGreeting(to, conversation) {
  conversation.stage = "awaiting_photo";
  persistConversation(conversation);
  return replyButtons(to, t(conversation).greeting, standardButtons(conversation), conversation);
}

async function handleImage(to, message, conversation) {
  const mediaId = message.image?.id ?? message.image?.fileName ?? message.id ?? "demo-image";
  const analysis = chooseAnalysis(mediaId);
  conversation.stage = "estimate_ready";
  conversation.estimate = analysis;
  conversation.latestImage = {
    id: mediaId,
    fileName: message.image?.fileName ?? "whatsapp-image",
    mimeType: message.image?.mimeType ?? message.image?.mime_type ?? "image/jpeg",
    byteSize: message.image?.byteSize ?? null,
    receivedAt: new Date().toISOString()
  };
  persistConversation(conversation);

  await replyText(to, t(conversation).uploaded, conversation);
  await replyText(to, formatEstimate(analysis, conversation), conversation);
  return replyButtons(
    to,
    t(conversation).scheduleQuestion,
    [
      { id: "schedule_pickup", title: t(conversation).buttons.schedule },
      { id: "grade_tips", title: t(conversation).buttons.tips },
      { id: "support", title: t(conversation).buttons.support }
    ],
    conversation
  );
}

async function handleLocation(to, message, conversation) {
  const text = t(conversation);
  const pickup = savePickup({
    id: `PKU-${Date.now()}`,
    phone: conversation.phone,
    status: "ASSIGNED",
    collector: "Tawanda",
    location: message.location,
    scheduledWindow: "Tomorrow 08:00-12:00"
  });

  if (conversation.estimate) {
    addWalletTransaction({
      phone: conversation.phone,
      pickupId: pickup.id,
      type: "estimate_pending",
      status: "pending",
      amountUsd: conversation.estimate.amountUsd,
      note: conversation.estimate.material
    });
  }

  conversation.stage = "pickup_assigned";
  persistConversation(conversation);

  return replyText(
    to,
    [
      text.pickupScheduled,
      "",
      `Pickup ID: ${pickup.id}`,
      `${text.window}: Tomorrow 08:00-12:00`,
      `${text.collector}: Tawanda`,
      `${text.status}: Assigned`,
      "",
      text.walletCredit
    ].join("\n"),
    conversation
  );
}

async function handleLanguage(to, language, conversation) {
  conversation.language = language;
  persistConversation(conversation);
  return replyButtons(
    to,
    `${t(conversation).languageSet}\n\n${t(conversation).greeting}`,
    standardButtons(conversation),
    conversation
  );
}

async function handleButton(to, buttonId, conversation) {
  if (buttonId === "lang_en") return handleLanguage(to, "en", conversation);
  if (buttonId === "lang_sn") return handleLanguage(to, "sn", conversation);
  if (buttonId === "lang_nd") return handleLanguage(to, "nd", conversation);

  if (buttonId === "demo_estimate") {
    const analysis = chooseAnalysis(`demo_estimate_${conversation.language}`);
    conversation.estimate = analysis;
    conversation.stage = "estimate_ready";
    persistConversation(conversation);
    await replyText(to, formatEstimate(analysis, conversation), conversation);
    return replyButtons(
      to,
      t(conversation).readyQuestion,
      [
        { id: "schedule_pickup", title: t(conversation).buttons.schedule },
        { id: "grade_tips", title: t(conversation).buttons.tips }
      ],
      conversation
    );
  }

  if (buttonId === "schedule_pickup") {
    conversation.stage = "awaiting_location";
    return replyText(to, t(conversation).shareLocation, conversation);
  }

  if (buttonId === "grade_tips") {
    return replyText(to, t(conversation).tips, conversation);
  }

  if (buttonId === "wallet_status") {
    const summary = getWalletSummary(conversation.phone);
    return replyText(to, formatWalletSummary(summary, conversation), conversation);
  }

  if (buttonId === "support") {
    conversation.stage = "support";
    persistConversation(conversation);
    return replyText(to, t(conversation).support, conversation);
  }

  return handleGreeting(to, conversation);
}

async function handleText(to, text, conversation) {
  const normalized = text.trim().toLowerCase();

  if (["english", "en"].includes(normalized)) return handleLanguage(to, "en", conversation);
  if (["shona", "sn"].includes(normalized)) return handleLanguage(to, "sn", conversation);
  if (["ndebele", "nd"].includes(normalized)) return handleLanguage(to, "nd", conversation);

  if (!normalized || ["hi", "hello", "start", "menu"].includes(normalized)) {
    return handleGreeting(to, conversation);
  }

  if (normalized.includes("estimate") || normalized.includes("demo")) {
    return handleButton(to, "demo_estimate", conversation);
  }

  if (normalized.includes("pickup") || normalized.includes("schedule")) {
    return handleButton(to, "schedule_pickup", conversation);
  }

  if (normalized.includes("wallet") || normalized.includes("pay")) {
    return handleButton(to, "wallet_status", conversation);
  }

  if (normalized.includes("support") || normalized.includes("help")) {
    return handleButton(to, "support", conversation);
  }

  if (conversation.stage === "awaiting_location") {
    const pickup = savePickup({
      id: `PKU-${Date.now()}`,
      phone: conversation.phone,
      status: "ASSIGNED",
      collector: "Tawanda",
      address: text,
      scheduledWindow: "Tomorrow 08:00-12:00"
    });

    if (conversation.estimate) {
      addWalletTransaction({
        phone: conversation.phone,
        pickupId: pickup.id,
        type: "estimate_pending",
        status: "pending",
        amountUsd: conversation.estimate.amountUsd,
        note: conversation.estimate.material
      });
    }

    conversation.stage = "pickup_assigned";
    persistConversation(conversation);
    return replyText(
      to,
      `${t(conversation).pickupAddress} "${text}". ${t(conversation).assigned}`,
      conversation
    );
  }

  return replyButtons(to, t(conversation).fallback, standardButtons(conversation), conversation);
}

export async function handleIncomingMessage(message) {
  const from = message.from;
  const conversation = getConversation(from);
  remember(conversation, "in", message);

  if (message.type === "image") {
    return handleImage(from, message, conversation);
  }

  if (message.type === "location") {
    return handleLocation(from, message, conversation);
  }

  if (message.type === "interactive") {
    const buttonId =
      message.interactive?.button_reply?.id ??
      message.interactive?.list_reply?.id ??
      "menu";
    return handleButton(from, buttonId, conversation);
  }

  if (message.type === "button") {
    return handleButton(from, message.button?.payload ?? message.button?.text ?? "menu", conversation);
  }

  const text = message.text?.body ?? "";
  return handleText(from, text, conversation);
}

export function getConversations() {
  return listConversations().map((conversation) => ({
    ...conversation,
    languageName: languageNames[conversation.language] ?? "English"
  }));
}
