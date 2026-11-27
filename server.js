
"use strict";

const express = require("express");
const helmet = require("helmet");
const { Telegraf } = require("telegraf");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TOKEN = process.env.BOT_TOKEN;

app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(express.json());
app.use(express.static(__dirname));

let bot = null;
let botInfo = null;

if (TOKEN) {
  bot = new Telegraf(TOKEN);

  bot.telegram.getMe()
    .then(info => {
      botInfo = info;
      console.log("Telegram bot connected:", info.username);
    })
    .catch(err => {
      console.error("Telegram bot connection failed:", err.message);
    });

  bot.launch().catch(err => {
    console.error("Bot launch error:", err.message);
  });
}

app.get("/api/status", (req, res) => {
  res.json({
    server: "online",
    telegram: botInfo ? "connected" : "disconnected",
    bot: botInfo ? botInfo.username : null,
    transfer: "not_configured"
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});

process.once("SIGINT", () => {
  if (bot) bot.stop("SIGINT");
  process.exit(0);
});

process.once("SIGTERM", () => {
  if (bot) bot.stop("SIGTERM");
  process.exit(0);
});
