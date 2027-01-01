// API tests. They need a running MongoDB: set TEST_MONGODB_URL, or have one on localhost:27017.
// Each run uses its own throwaway database and never reads MONGODB_URL from .env.
process.env.SECRET_KEY = "test_secret_key";
process.env.GOOGLE_CLIENT_ID = "test-client-id";

const { test, before, after, beforeEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");

const TEST_MONGODB_URL = process.env.TEST_MONGODB_URL || "mongodb://127.0.0.1:27017";

let server;
let baseUrl;
let userCount = 0;
let user;

async function request(method, path, { token, body } = {}) {
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// Registers a new user and returns helpers that act as that user
async function newUser() {
  userCount += 1;
  const res = await request("POST", "/auth/register", {
    body: { name: "Test User", email: `user${userCount}@example.com`, password: "password123" },
  });
  assert.equal(res.status, 201);
  const token = res.body.access_token;
  const call = (method, path, body) => request(method, path, { token, body });

  const create = async (path, body) => {
    const created = await call("POST", path, body);
    assert.equal(created.status, 201, JSON.stringify(created.body));
    return created.body;
  };
  const categories = (await call("GET", "/categories/")).body;

  return {
    call,
    categoryId: (name) => categories.find((c) => c.name === name).id,
    addAccount: (name, balance) => create("/accounts/", { name, type: "bank", balance }),
    addCategory: (name) => create("/categories/", { name }),
    addBudget: (category_id, limit_amount, date = new Date()) =>
      create("/budgets/", {
        category_id,
        limit_amount,
        month: date.getUTCMonth() + 1,
        year: date.getUTCFullYear(),
      }),
    addTransaction: (fields) =>
      create("/transactions/", { type: "expense", date: new Date().toISOString(), ...fields }),
    balance: async (id) => (await call("GET", "/accounts/")).body.find((a) => a.id === id).balance,
    activeAlerts: async (date = new Date()) => {
      const query = `month=${date.getUTCMonth() + 1}&year=${date.getUTCFullYear()}`;
      return (await call("GET", `/dashboard/summary?${query}`)).body.active_alerts;
    },
  };
}

before(async () => {
  await mongoose.connect(TEST_MONGODB_URL, {
    dbName: `spendwise_test_${process.pid}_${Date.now()}`,
    serverSelectionTimeoutMS: 5000,
  });
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (server) {
    server.closeAllConnections();
    server.close();
  }
});

beforeEach(async () => {
  user = await newUser();
});

// ── Auth ────────────────────────────────────────────────

test("requests without a token are rejected", async () => {
  assert.equal((await request("GET", "/accounts/")).status, 401);
});

test("older accounts with capitals or spaces in the email can still sign in", async () => {
  const register = (email) =>
    request("POST", "/auth/register", { body: { name: "Old User", email, password: "password123" } });
  const login = (email) => request("POST", "/auth/login", { body: { email, password: "password123" } });

  const created = await register("old.user@example.com");
  assert.equal(created.status, 201);
  // Write past the schema, which would lowercase the email
  await User.collection.updateOne(
    { email: "old.user@example.com" },
    { $set: { email: " Old.User@Example.com " } }
  );

  for (const email of ["old.user@example.com", "Old.User@Example.com", " OLD.USER@example.com "]) {
    const res = await login(email);
    assert.equal(res.status, 200, email);
    assert.equal(res.body.user.id, created.body.user.id);
  }
  assert.equal((await login("oldXuser@example.com")).status, 401);
  assert.equal((await register("old.user@example.com")).status, 400);

  const google = await googleLogin(googleToken({ sub: "google-old", email: "old.user@example.com" }));
  assert.equal(google.status, 409);
});

// ── Transactions and balances ───────────────────────────

test("creating and deleting a transaction updates the balance", async () => {
  const account = await user.addAccount("Bank", 1000);
  const txn = await user.addTransaction({
    account_id: account.id, category_id: user.categoryId("Shopping"), amount: 200,
  });
  assert.equal(await user.balance(account.id), 800);

  assert.equal((await user.call("DELETE", `/transactions/${txn.id}`)).status, 204);
  assert.equal(await user.balance(account.id), 1000);
});

test("editing the amount or type adjusts the same account", async () => {
  const account = await user.addAccount("Bank", 1000);
  const txn = await user.addTransaction({
    account_id: account.id, category_id: user.categoryId("Other"), amount: 200,
  });

  await user.call("PUT", `/transactions/${txn.id}`, { amount: 300 });
  assert.equal(await user.balance(account.id), 700);

  await user.call("PUT", `/transactions/${txn.id}`, { type: "income" });
  assert.equal(await user.balance(account.id), 1300);
});

test("moving a transaction refunds the old account and charges the new one", async () => {
  const bank = await user.addAccount("Bank", 1000);
  const cash = await user.addAccount("Cash", 500);
  const txn = await user.addTransaction({
    account_id: bank.id, category_id: user.categoryId("Shopping"), amount: 200,
  });

  // The edit form always sends amount and type, even when they have not changed
  const res = await user.call("PUT", `/transactions/${txn.id}`, {
    account_id: cash.id, amount: 200, type: "expense",
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.account_id, cash.id);
  assert.equal(await user.balance(bank.id), 1000);
  assert.equal(await user.balance(cash.id), 300);
});

test("moving a transaction while changing its amount and type", async () => {
  const bank = await user.addAccount("Bank", 1000);
  const cash = await user.addAccount("Cash", 500);
  const txn = await user.addTransaction({
    account_id: bank.id, category_id: user.categoryId("Other"), amount: 200,
  });

  await user.call("PUT", `/transactions/${txn.id}`, {
    account_id: cash.id, amount: 50, type: "income",
  });
  assert.equal(await user.balance(bank.id), 1000);
  assert.equal(await user.balance(cash.id), 550);
});

test("a transaction cannot be moved to another user's account", async () => {
  const other = await newUser();
  const theirs = await other.addAccount("Theirs", 1000);
  const mine = await user.addAccount("Mine", 1000);
  const txn = await user.addTransaction({
    account_id: mine.id, category_id: user.categoryId("Shopping"), amount: 200,
  });

  const res = await user.call("PUT", `/transactions/${txn.id}`, {
    account_id: theirs.id, amount: 900, type: "expense",
  });
  assert.equal(res.status, 404);
  assert.equal(await other.balance(theirs.id), 1000);
  assert.equal(await user.balance(mine.id), 800);
});

test("an invalid edit leaves the balance unchanged", async () => {
  const account = await user.addAccount("Bank", 1000);
  const txn = await user.addTransaction({
    account_id: account.id, category_id: user.categoryId("Shopping"), amount: 200,
  });

  const res = await user.call("PUT", `/transactions/${txn.id}`, { amount: -50 });
  assert.notEqual(res.status, 200);
  assert.equal(await user.balance(account.id), 800);
});

// ── Budget alerts ───────────────────────────────────────

test("the alert count follows edits and deletes", async () => {
  const account = await user.addAccount("Bank", 5000);
  const category_id = user.categoryId("Shopping");
  await user.addBudget(category_id, 1000);
  const txn = await user.addTransaction({ account_id: account.id, category_id, amount: 899 });
  assert.equal(await user.activeAlerts(), 0);

  await user.call("PUT", `/transactions/${txn.id}`, { amount: 900 });
  assert.equal(await user.activeAlerts(), 1);

  await user.call("PUT", `/transactions/${txn.id}`, { amount: 100 });
  assert.equal(await user.activeAlerts(), 0);

  await user.call("PUT", `/transactions/${txn.id}`, { amount: 2000 });
  assert.equal(await user.activeAlerts(), 1);
  await user.call("DELETE", `/transactions/${txn.id}`);
  assert.equal(await user.activeAlerts(), 0);
});

test("an alert does not carry over into another month", async () => {
  const account = await user.addAccount("Bank", 5000);
  const category_id = user.categoryId("Shopping");
  const january = new Date("2026-01-15T12:00:00Z");
  const february = new Date("2026-02-15T12:00:00Z");
  await user.addBudget(category_id, 1000, january);
  await user.addTransaction({
    account_id: account.id, category_id, amount: 1500, date: january.toISOString(),
  });

  assert.equal(await user.activeAlerts(january), 1);
  assert.equal(await user.activeAlerts(february), 0);
});

// ── Deleting accounts and categories ────────────────────

test("an account can only be deleted once it has no transactions", async () => {
  const account = await user.addAccount("Bank", 1000);
  const txn = await user.addTransaction({
    account_id: account.id, category_id: user.categoryId("Shopping"), amount: 200,
  });

  assert.equal((await user.call("DELETE", `/accounts/${account.id}`)).status, 409);
  assert.equal(await user.balance(account.id), 800);

  await user.call("DELETE", `/transactions/${txn.id}`);
  assert.equal((await user.call("DELETE", `/accounts/${account.id}`)).status, 204);
});

test("a category can only be deleted once nothing uses it", async () => {
  const account = await user.addAccount("Bank", 1000);
  const category = await user.addCategory("Subscriptions");
  const txn = await user.addTransaction({
    account_id: account.id, category_id: category.id, amount: 200,
  });
  const path = `/categories/${category.id}`;
  assert.equal((await user.call("DELETE", path)).status, 409);

  await user.call("DELETE", `/transactions/${txn.id}`);
  const budget = await user.addBudget(category.id, 1000);
  assert.equal((await user.call("DELETE", path)).status, 409);

  await user.call("DELETE", `/budgets/${budget.id}`);
  assert.equal((await user.call("DELETE", path)).status, 204);
});

test("another user's account cannot be deleted", async () => {
  const other = await newUser();
  const theirs = await other.addAccount("Theirs", 1000);
  assert.equal((await user.call("DELETE", `/accounts/${theirs.id}`)).status, 404);
  assert.equal(await other.balance(theirs.id), 1000);
});

// ── Google sign-in ──────────────────────────────────────

// Stand in for Google's signing keys, so the real token checks run without the network
const googleKeys = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});
mock.method(OAuth2Client.prototype, "getFederatedSignonCertsAsync", async () => ({
  certs: { "test-key": googleKeys.publicKey },
  format: "PEM",
}));

function googleToken(claims = {}, { audience = "test-client-id", expiresIn = "1h", key = googleKeys.privateKey } = {}) {
  const payload = { sub: "google-1", email: "Google.User@gmail.com", email_verified: true, name: "Google User", ...claims };
  return jwt.sign(payload, key, {
    algorithm: "RS256", keyid: "test-key", issuer: "https://accounts.google.com", audience, expiresIn,
  });
}
const googleLogin = (credential) => request("POST", "/auth/google", { body: { credential } });

test("Google sign-in creates an account once, then signs in to it", async () => {
  const first = await googleLogin(googleToken());
  assert.equal(first.status, 201);
  assert.equal(first.body.user.email, "google.user@gmail.com");
  assert.equal(first.body.user.google_connected, true);

  // Matched by Google ID, so it still works after the Google email changes
  const again = await googleLogin(googleToken({ email: "renamed@gmail.com" }));
  assert.equal(again.status, 200);
  assert.equal(again.body.user.id, first.body.user.id);

  const me = await request("GET", "/auth/me", { token: again.body.access_token });
  assert.equal(me.body.id, first.body.user.id);
});

test("an account created with Google cannot be opened with a password", async () => {
  await googleLogin(googleToken({ sub: "google-2", email: "nopassword@gmail.com" }));
  const res = await request("POST", "/auth/login", { body: { email: "nopassword@gmail.com", password: "anything" } });
  assert.equal(res.status, 401);
});

test("untrusted Google tokens are rejected", async () => {
  const otherKeys = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  const claims = { sub: "google-bad", email: "bad@gmail.com" };
  const tokens = {
    "for another app": googleToken(claims, { audience: "someone-else" }),
    expired: googleToken(claims, { expiresIn: "-2h" }),
    "signed by someone else": googleToken(claims, { key: otherKeys.privateKey }),
    "unverified email": googleToken({ ...claims, email_verified: false }),
    garbage: "not-a-token",
    missing: undefined,
    "not a string": { $ne: null },
  };
  for (const [name, token] of Object.entries(tokens)) {
    assert.equal((await googleLogin(token)).status, 400, name);
  }
});

test("a password account is only joined to Google by its signed-in owner", async () => {
  const me = (await user.call("GET", "/auth/me")).body;
  assert.equal(me.google_connected, false);
  const credential = googleToken({ sub: "google-3", email: me.email });
  assert.equal((await googleLogin(credential)).status, 409);

  assert.equal((await request("POST", "/auth/google/connect", { body: { credential } })).status, 401);
  const connected = await user.call("POST", "/auth/google/connect", { credential });
  assert.equal(connected.status, 200);
  assert.equal(connected.body.google_connected, true);

  const login = await googleLogin(credential);
  assert.equal(login.status, 200);
  assert.equal(login.body.user.id, me.id);
});

test("a Google account cannot be connected to two users", async () => {
  const credential = googleToken({ sub: "google-4", email: "shared@gmail.com" });
  assert.equal((await user.call("POST", "/auth/google/connect", { credential })).status, 200);
  const other = await newUser();
  assert.equal((await other.call("POST", "/auth/google/connect", { credential })).status, 409);
});

test("Google sign-in is off when no client ID is set", async () => {
  delete process.env.GOOGLE_CLIENT_ID;
  try {
    assert.equal((await googleLogin(googleToken())).status, 503);
  } finally {
    process.env.GOOGLE_CLIENT_ID = "test-client-id";
  }
});
