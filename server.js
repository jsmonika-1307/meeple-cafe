// ============================================================
// Meeple Café — Express Backend  (server.js)
// Port: 3001  |  DB: meeplecafe_db on port 5432
// ============================================================

const express  = require("express");
const cors     = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json());
const path = require("path");
app.use(express.static(path.join(__dirname)));
// ── PostgreSQL Connection Pool ───────────────────────────────
const pool = new Pool({
  host:     process.env.DB_HOST     || "localhost",
  port:     parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME     || "meeplecafe_db",
  user:     process.env.DB_USER     || "postgres",
  password: process.env.DB_PASSWORD || "",
  ssl:      process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

pool.connect()
  .then(client => {
    console.log("✅  PostgreSQL connected — meeplecafe_db");
    client.release();
  })
  .catch(err => {
    console.error("❌  PostgreSQL connection failed:", err.message);
    process.exit(1);
  });

// ── Helpers ──────────────────────────────────────────────────
const handleError = (res, err, msg = "Internal server error") => {
  console.error(msg, err.message);
  res.status(500).json({ error: msg });
};

// ============================================================
// ROUTES — Menu
// ============================================================

// GET /api/menu  — returns all items (optionally filter by ?category=&tag=)
app.get("/api/menu", async (req, res) => {
  try {
    const { category, tag } = req.query;
    const params = [];
    const conditions = [];

    if (category && category !== "all") {
      if (category === "veg" || category === "non-veg") {
        // tag-based filter
        params.push(category);
        conditions.push(`tag = $${params.length}`);
      } else {
        params.push(category);
        conditions.push(`category = $${params.length}`);
      }
    }
    if (tag) {
      params.push(tag);
      conditions.push(`tag = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await pool.query(
      `SELECT id, name, category, price, description, tag, image_url
       FROM menu_items ${where} ORDER BY id`,
      params
    );
    res.json(rows);
  } catch (err) {
    handleError(res, err, "Failed to fetch menu");
  }
});

// ============================================================
// ROUTES — Board Games
// ============================================================

// GET /api/games  — returns all games (optionally filter by ?category=&search=)
app.get("/api/games", async (req, res) => {
  try {
    const { category, search } = req.query;
    const params = [];
    const conditions = [];

    if (category && category !== "all") {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      conditions.push(
        `(LOWER(name) LIKE $${params.length} OR LOWER(description) LIKE $${params.length})`
      );
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await pool.query(
      `SELECT id, name, category, players, play_time, level, description, image_url, status
       FROM board_games ${where} ORDER BY name`,
      params
    );
    res.json(rows);
  } catch (err) {
    handleError(res, err, "Failed to fetch games");
  }
});

// PATCH /api/games/:id/status  — update game status (available | playing)
app.patch("/api/games/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["available", "playing"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }
    const { rows } = await pool.query(
      "UPDATE board_games SET status = $1 WHERE id = $2 RETURNING id, name, status",
      [status, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Game not found" });
    res.json(rows[0]);
  } catch (err) {
    handleError(res, err, "Failed to update game status");
  }
});

// ============================================================
// ROUTES — Bookings
// ============================================================

// POST /api/bookings  — save a new booking
app.post("/api/bookings", async (req, res) => {
  try {
    const { name, phone, email, date, time, players, notes } = req.body;

    // Validate required fields
    if (!name || !phone || !email || !date || !time || !players) {
      return res.status(400).json({ error: "Missing required booking fields" });
    }

    const resId = "DD-" + Math.floor(100000 + Math.random() * 900000);

    const { rows } = await pool.query(
      `INSERT INTO bookings
         (reservation_id, customer_name, customer_phone, customer_email,
          booking_date, booking_time, player_count, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [resId, name, phone, email, date, time, parseInt(players), notes || null]
    );

    res.status(201).json({
      success: true,
      reservation_id: rows[0].reservation_id,
      booking: rows[0],
    });
  } catch (err) {
    handleError(res, err, "Failed to save booking");
  }
});

// GET /api/bookings  — list all bookings (admin use)
app.get("/api/bookings", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM bookings ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    handleError(res, err, "Failed to fetch bookings");
  }
});

// ── Health Check ─────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok", db: "meeplecafe_db" }));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🎲  Meeple Café server running → http://localhost:${PORT}`);
});