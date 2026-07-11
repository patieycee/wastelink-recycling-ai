import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const dbPath = process.env.WASTELINK_DB_PATH ?? "./data/wastelink.db";

if (dbPath !== ":memory:") {
  mkdirSync(dirname(resolve(dbPath)), { recursive: true });
}

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    phone TEXT PRIMARY KEY,
    language TEXT NOT NULL DEFAULT 'en',
    stage TEXT NOT NULL DEFAULT 'new',
    estimate_json TEXT,
    latest_image_json TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    direction TEXT NOT NULL,
    message_json TEXT NOT NULL,
    at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pickups (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL,
    status TEXT NOT NULL,
    collector TEXT,
    location_json TEXT,
    address TEXT,
    scheduled_window TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS wallet_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    pickup_id TEXT,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    amount_usd REAL NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_messages_phone ON messages(phone);
  CREATE INDEX IF NOT EXISTS idx_pickups_phone ON pickups(phone);
  CREATE INDEX IF NOT EXISTS idx_wallet_phone ON wallet_transactions(phone);
  CREATE INDEX IF NOT EXISTS idx_wallet_pickup ON wallet_transactions(pickup_id);
`);

const stmts = {
  getConversation: db.prepare("SELECT * FROM conversations WHERE phone = ?"),
  insertConversation: db.prepare(`
    INSERT INTO conversations (phone, language, stage, estimate_json, latest_image_json, created_at, updated_at)
    VALUES (@phone, @language, @stage, @estimate_json, @latest_image_json, @created_at, @updated_at)
  `),
  updateConversation: db.prepare(`
    UPDATE conversations
    SET language = @language, stage = @stage, estimate_json = @estimate_json,
        latest_image_json = @latest_image_json, updated_at = @updated_at
    WHERE phone = @phone
  `),
  allPhones: db.prepare("SELECT phone FROM conversations ORDER BY updated_at DESC"),

  insertMessage: db.prepare(
    "INSERT INTO messages (phone, direction, message_json, at) VALUES (?, ?, ?, ?)"
  ),
  messagesForPhone: db.prepare("SELECT * FROM messages WHERE phone = ? ORDER BY id ASC"),

  upsertPickup: db.prepare(`
    INSERT INTO pickups (id, phone, status, collector, location_json, address, scheduled_window, created_at, updated_at)
    VALUES (@id, @phone, @status, @collector, @location_json, @address, @scheduled_window, @created_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      status = excluded.status,
      collector = excluded.collector,
      location_json = excluded.location_json,
      address = excluded.address,
      scheduled_window = excluded.scheduled_window,
      updated_at = excluded.updated_at
  `),
  getPickup: db.prepare("SELECT * FROM pickups WHERE id = ?"),
  latestPickupForPhone: db.prepare(
    "SELECT * FROM pickups WHERE phone = ? ORDER BY created_at DESC LIMIT 1"
  ),

  insertWalletTx: db.prepare(`
    INSERT INTO wallet_transactions (phone, pickup_id, type, status, amount_usd, note, created_at)
    VALUES (@phone, @pickup_id, @type, @status, @amount_usd, @note, @created_at)
  `),
  walletTxForPhone: db.prepare("SELECT * FROM wallet_transactions WHERE phone = ? ORDER BY id ASC"),
  pendingTxForPickup: db.prepare(
    "SELECT * FROM wallet_transactions WHERE pickup_id = ? AND status = 'pending' ORDER BY id DESC LIMIT 1"
  ),
  updateTxStatusAndAmount: db.prepare(
    "UPDATE wallet_transactions SET status = ?, amount_usd = ?, note = ? WHERE id = ?"
  )
};

function nowIso() {
  return new Date().toISOString();
}

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function safeParse(json) {
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function rowToConversation(row) {
  return {
    phone: row.phone,
    language: row.language,
    stage: row.stage,
    estimate: safeParse(row.estimate_json),
    latestImage: safeParse(row.latest_image_json)
  };
}

function rowToPickup(row) {
  return {
    id: row.id,
    phone: row.phone,
    status: row.status,
    collector: row.collector,
    location: safeParse(row.location_json),
    address: row.address,
    scheduledWindow: row.scheduled_window,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function rowToTx(row) {
  return {
    id: row.id,
    phone: row.phone,
    pickupId: row.pickup_id,
    type: row.type,
    status: row.status,
    amountUsd: row.amount_usd,
    note: row.note,
    createdAt: row.created_at
  };
}

export function getOrCreateConversation(phone) {
  const existing = stmts.getConversation.get(phone);
  if (existing) return rowToConversation(existing);

  const now = nowIso();
  const fresh = {
    phone,
    language: "en",
    stage: "new",
    estimate_json: null,
    latest_image_json: null,
    created_at: now,
    updated_at: now
  };
  stmts.insertConversation.run(fresh);
  return rowToConversation(fresh);
}

export function saveConversation(conversation) {
  stmts.updateConversation.run({
    phone: conversation.phone,
    language: conversation.language,
    stage: conversation.stage,
    estimate_json: conversation.estimate ? JSON.stringify(conversation.estimate) : null,
    latest_image_json: conversation.latestImage ? JSON.stringify(conversation.latestImage) : null,
    updated_at: nowIso()
  });
  return conversation;
}

export function appendMessage(phone, direction, message) {
  stmts.insertMessage.run(phone, direction, JSON.stringify(message ?? null), nowIso());
}

export function getMessages(phone, limit = 50) {
  const rows = stmts.messagesForPhone.all(phone);
  return rows.slice(-limit).map((row) => ({
    direction: row.direction,
    message: safeParse(row.message_json),
    at: row.at
  }));
}

export function savePickup(pickup) {
  const now = nowIso();
  stmts.upsertPickup.run({
    id: pickup.id,
    phone: pickup.phone,
    status: pickup.status,
    collector: pickup.collector ?? null,
    location_json: pickup.location ? JSON.stringify(pickup.location) : null,
    address: pickup.address ?? null,
    scheduled_window: pickup.scheduledWindow ?? null,
    created_at: pickup.createdAt ?? now,
    updated_at: now
  });
  return getLatestPickup(pickup.phone);
}

export function getLatestPickup(phone) {
  const row = stmts.latestPickupForPhone.get(phone);
  return row ? rowToPickup(row) : null;
}

export function getPickupById(pickupId) {
  const row = stmts.getPickup.get(pickupId);
  return row ? rowToPickup(row) : null;
}

export function addWalletTransaction({ phone, pickupId, type, status, amountUsd, note }) {
  stmts.insertWalletTx.run({
    phone,
    pickup_id: pickupId ?? null,
    type,
    status,
    amount_usd: amountUsd,
    note: note ?? null,
    created_at: nowIso()
  });
}

export function getWalletSummary(phone) {
  const rows = stmts.walletTxForPhone.all(phone);
  const pendingUsd = rows.filter((row) => row.status === "pending").reduce((sum, row) => sum + row.amount_usd, 0);
  // "available" transactions add to the spendable balance; "paid_out" transactions
  // (recorded as negative amounts) subtract from it, so both belong in this sum.
  const availableUsd = rows
    .filter((row) => row.status === "available" || row.status === "paid_out")
    .reduce((sum, row) => sum + row.amount_usd, 0);
  const paidOutUsd = rows
    .filter((row) => row.status === "paid_out")
    .reduce((sum, row) => sum + Math.abs(row.amount_usd), 0);

  return {
    phone,
    pendingUsd: round2(pendingUsd),
    availableUsd: round2(availableUsd),
    paidOutUsd: round2(paidOutUsd),
    transactions: rows.map(rowToTx)
  };
}

/**
 * Simulates the collector confirming a pickup at collection time. Moves the
 * matching pending wallet transaction to "available" so it can be cashed out,
 * optionally adjusting the amount if the collector re-graded the load.
 */
export function confirmPickup(pickupId, { adjustedAmountUsd } = {}) {
  const pickupRow = stmts.getPickup.get(pickupId);
  if (!pickupRow) {
    throw new Error(`Pickup ${pickupId} was not found.`);
  }

  const pickup = rowToPickup(pickupRow);
  pickup.status = "CONFIRMED";
  savePickup(pickup);

  const txRow = stmts.pendingTxForPickup.get(pickupId);
  if (txRow) {
    const finalAmount = adjustedAmountUsd ?? txRow.amount_usd;
    const note =
      adjustedAmountUsd !== undefined && adjustedAmountUsd !== txRow.amount_usd
        ? `Adjusted by collector from $${txRow.amount_usd.toFixed(2)} to $${finalAmount.toFixed(2)}`
        : txRow.note;
    stmts.updateTxStatusAndAmount.run("available", finalAmount, note, txRow.id);
  }

  return { pickup, wallet: getWalletSummary(pickup.phone) };
}

/**
 * Simulates a cash-out from available balance to mobile money / bank.
 */
export function payout(phone, amountUsd) {
  if (!(amountUsd > 0)) {
    throw new Error("Payout amount must be greater than zero.");
  }
  const summary = getWalletSummary(phone);
  if (amountUsd > summary.availableUsd) {
    throw new Error(
      `Insufficient available balance: requested $${amountUsd.toFixed(2)}, available $${summary.availableUsd.toFixed(2)}.`
    );
  }
  addWalletTransaction({
    phone,
    type: "payout",
    status: "paid_out",
    amountUsd: -Math.abs(amountUsd),
    note: "Cashed out to mobile money"
  });
  return getWalletSummary(phone);
}

export function listConversations() {
  return stmts.allPhones.all().map(({ phone }) => {
    const conversation = getOrCreateConversation(phone);
    return {
      ...conversation,
      pickup: getLatestPickup(phone),
      wallet: getWalletSummary(phone),
      messages: getMessages(phone, 20)
    };
  });
}
