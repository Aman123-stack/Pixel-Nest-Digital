// PixelNest Digital website server: serves the site and stores contact-form enquiries in MongoDB.
"use strict";
const express = require("express");
const crypto = require("crypto");
const path = require("path");
const { MongoClient } = require("mongodb");

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "";
const DB_NAME = process.env.MONGODB_DB || "pixelnest";
const ADMIN_KEY = process.env.ADMIN_KEY || "";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));

// Let the static site (pixel-nest-digital.onrender.com) send enquiries here.
const ALLOWED_ORIGINS = new Set(["https://pixel-nest-digital.onrender.com", "https://pixel-nest-digital-1.onrender.com"]);
app.use(["/api/enquiries", "/api/health"], (req, res, next) => {
  const origin = req.get("origin");
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
    res.set("Access-Control-Allow-Methods", "GET, POST");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    res.set("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ---------- database ----------
let enquiries = null;
let lastDbError = "", dbAttempts = 0;
async function connectDb() {
  if (!MONGODB_URI) { console.warn("MONGODB_URI not set: enquiries will not be saved"); return; }
  dbAttempts++;
  try {
    const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    enquiries = client.db(DB_NAME).collection("enquiries");
    await enquiries.createIndex({ createdAt: -1 });
    lastDbError = "";
    console.log("Connected to MongoDB database:", DB_NAME);
  } catch (err) {
    lastDbError = String(err.message || err).replace(/mongodb(\+srv)?:\/\/[^\s@]*@/g, "mongodb://***@").slice(0, 300);
    console.error("MongoDB connection failed (attempt " + dbAttempts + "):", lastDbError);
    setTimeout(connectDb, 30000); // retry in 30 s
  }
}

// ---------- helpers ----------
const SERVICES = ["Social media management", "Website building", "Both"];
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const hits = new Map(); // simple rate limit: 5 enquiries per IP per 10 minutes
function rateLimited(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  list.push(now); hits.set(ip, list);
  return list.length > 5;
}
setInterval(() => { const now = Date.now(); for (const [ip, l] of hits) if (l.every(t => now - t > 600000)) hits.delete(ip); }, 600000).unref();
function isAdmin(req) {
  const given = String(req.get("x-admin-key") || "");
  if (!ADMIN_KEY || !given) return false;
  const a = crypto.createHash("sha256").update(given).digest(), b = crypto.createHash("sha256").update(ADMIN_KEY).digest();
  return crypto.timingSafeEqual(a, b);
}

// ---------- API ----------
app.get("/api/health", (req, res) => res.json({ ok: true, database: !!enquiries, uriSet: !!MONGODB_URI, uriScheme: MONGODB_URI.split("://")[0] || null, attempts: dbAttempts, lastError: enquiries ? null : (lastDbError || null) }));

app.post("/api/enquiries", async (req, res) => {
  if (!enquiries) return res.status(503).json({ ok: false, error: "Database not connected" });
  if (rateLimited(req.ip)) return res.status(429).json({ ok: false, error: "Too many enquiries. Please try again later." });
  const b = req.body || {};
  if (clean(b.website, 200)) return res.json({ ok: true }); // hidden spam-trap field filled: ignore quietly
  const doc = {
    name: clean(b.name, 100),
    phone: clean(b.phone, 20),
    email: clean(b.email, 120),
    business: clean(b.business, 120),
    service: SERVICES.includes(b.service) ? b.service : "Both",
    message: clean(b.message, 2000),
    status: "new",
    source: "website",
    createdAt: new Date(),
  };
  if (!doc.name) return res.status(400).json({ ok: false, error: "Name is required" });
  if (!/^[+\d][\d\s-]{6,18}$/.test(doc.phone)) return res.status(400).json({ ok: false, error: "Please enter a valid phone number" });
  if (doc.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doc.email)) return res.status(400).json({ ok: false, error: "Please enter a valid email" });
  try {
    const r = await enquiries.insertOne(doc);
    res.status(201).json({ ok: true, id: r.insertedId });
  } catch (err) {
    console.error("Insert failed:", err.message);
    res.status(500).json({ ok: false, error: "Could not save enquiry" });
  }
});

app.get("/api/enquiries", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ ok: false, error: "Wrong admin key" });
  if (!enquiries) return res.status(503).json({ ok: false, error: "Database not connected" });
  const list = await enquiries.find({}).sort({ createdAt: -1 }).limit(500).toArray();
  res.json({ ok: true, enquiries: list });
});

app.patch("/api/enquiries/:id", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ ok: false, error: "Wrong admin key" });
  if (!enquiries) return res.status(503).json({ ok: false, error: "Database not connected" });
  const status = ["new", "contacted", "won", "lost"].includes(req.body?.status) ? req.body.status : null;
  if (!status) return res.status(400).json({ ok: false, error: "Invalid status" });
  const { ObjectId } = require("mongodb");
  let id; try { id = new ObjectId(req.params.id); } catch { return res.status(400).json({ ok: false, error: "Invalid id" }); }
  await enquiries.updateOne({ _id: id }, { $set: { status, updatedAt: new Date() } });
  res.json({ ok: true });
});

// ---------- pages ----------
const send = file => (req, res) => res.sendFile(path.join(__dirname, file));
app.get("/", send("index.html"));
app.get("/index.html", send("index.html"));
app.get("/favicon.svg", send("favicon.svg"));
app.get("/og-image.png", send("og-image.png"));
app.get("/admin", send("admin.html"));
/* videos, fonts and the 3D library are cached for a week; our own CSS and JS are re-checked on every visit */
app.use("/media", express.static(path.join(__dirname, "media"), { setHeaders: (res, f) => res.setHeader("Cache-Control", /[\\/](css|js)[\\/]/.test(f) ? "no-cache" : "public, max-age=604800") }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, "index.html")));

app.listen(PORT, () => console.log("PixelNest site running on port " + PORT));
connectDb();
