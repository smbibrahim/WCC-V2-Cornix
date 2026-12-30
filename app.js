const express = require("express");

const app = express();
const PORT = process.env.PORT || 10000;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.use(express.json({ limit: "256kb" }));
app.use(express.text({ type: ["text/*", "application/octet-stream"], limit: "256kb" }));

const requestCounts = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  const current = requestCounts.get(ip);
  if (!current || now - current.startedAt >= 60_000) {
    requestCounts.set(ip, { startedAt: now, count: 1 });
    return next();
  }
  current.count += 1;
  if (current.count > 30) return res.status(429).json({ ok: false, error: "Rate limit exceeded" });
  next();
}

app.get("/", (_req, res) => res.json({ service: "WCC V2 Telegram Relay", status: "ok" }));
app.get("/health", (_req, res) => res.status(200).json({ ok: true }));

app.post("/webhook", rateLimit, async (req, res) => {
  if (!BOT_TOKEN || !CHAT_ID) {
    return res.status(503).json({ ok: false, error: "Telegram environment variables are not configured" });
  }

  let message;
  if (typeof req.body === "string") {
    message = req.body.trim();
  } else if (req.body && typeof req.body === "object") {
    message = typeof req.body.message === "string"
      ? req.body.message
      : typeof req.body.text === "string"
        ? req.body.text
        : JSON.stringify(req.body);
  } else {
    message = String(req.body || "").trim();
  }

  if (!message) return res.status(400).json({ ok: false, error: "Empty alert body" });
  if (message.length > 4096) return res.status(413).json({ ok: false, error: "Telegram message exceeds 4096 characters" });

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text: message, disable_web_page_preview: true })
    });
    const result = await telegramResponse.json();
    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram API rejected the message:", result.description || telegramResponse.status);
      return res.status(502).json({ ok: false, error: "Telegram delivery failed" });
    }
    return res.status(200).json({ ok: true, message_id: result.result.message_id });
  } catch (error) {
    console.error("Telegram delivery error:", error.message);
    return res.status(502).json({ ok: false, error: "Telegram delivery failed" });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`WCC V2 Telegram Relay listening on ${PORT}`));
