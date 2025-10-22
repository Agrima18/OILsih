// ===============================
// 🌾 Oilseed Forecast App (Express + ChatGPT)
// ===============================

import express from "express";
import path from "path";
import axios from "axios";
import OpenAI from "openai";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

// ===== Setup Paths =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== Load Environment Variables =====
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ===== Check API Key =====
if (!process.env.OPENAI_API_KEY) {
  console.error("❌ Missing OpenAI API key! Please set OPENAI_API_KEY in .env file.");
  process.exit(1);
} else {
  console.log("🔑 OpenAI API key loaded successfully!");
}

// ===== Initialize OpenAI Client =====
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ===== Middleware =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== Serve Static Files =====
app.use(express.static(path.join(__dirname, "public")));

// ===== Frontend Pages =====
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "dashboard.html"));
});

app.get("/blockchain", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "blockchain.html"));
});
app.get("/bulk", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "bulk.html"));
});app.get("/credit", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "credit.html"));
});app.get("/farmer", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "farmer.html"));
});app.get("/FPO", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "FPO.html"));
});app.get("/inventory", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "inventory.html"));
});app.get("/marke", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "marke.html"));
});app.get("/processor", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "processor.html"));
});app.get("/Quality", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "Quality.html"));
});app.get("/supplychain", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "supplychain.html"));
});app.get("/source", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "source.html"));
});
app.get("/alert", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "alert.html"));
});
app.get("/index", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});
app.get("/qualitycertificae", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "qualitycertificae.html"));
});
app.get("/prices", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "prices.html"));
});
app.get("/crop", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "crop.html"));
});
app.get("/price", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "price.html"));
});
app.get("/weather", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "weather.html"));
});
app.get("/retension", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "retension.html"));
});
// ===== Weather API (Open-Meteo Proxy) =====
app.get("/api/weather", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: "Missing latitude or longitude parameters." });
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,precipitation_sum,temperature_2m_min&timezone=auto`;
    const { data } = await axios.get(url);
    res.json(data);
  } catch (err) {
    console.error("🌦️ Weather API error:", err.message);
    res.status(500).json({ error: "Weather fetch failed" });
  }
});

// ===== Simulated Crop Yield API =====
app.get("/api/yield", async (req, res) => {
  try {
    const yieldData = {
      lastUpdated: new Date().toISOString(),
      summary: "Soybean and sunflower yields improving due to favorable rainfall; palm oil under mild stress.",
      crops: [
        { crop: "Soybean", yield: 3.4, change: +4.2, condition: "Excellent" },
        { crop: "Palm Oil", yield: 4.5, change: -2.1, condition: "Dry stress" },
        { crop: "Rapeseed", yield: 3.7, change: +1.9, condition: "Stable" },
        { crop: "Sunflower", yield: 2.3, change: +3.6, condition: "Improving" },
      ],
      weather: {
        ElNino: "Weakening",
        avgTemp: 28.5,
        rainfallPattern: "Above average in Asia, stable in Europe",
      },
    };

    res.json(yieldData);
  } catch (err) {
    console.error("🌾 Yield API error:", err.message);
    res.status(500).json({ error: "Failed to fetch yield data." });
  }
});

// ===== AI Market Forecast (ChatGPT API) =====
app.post("/api/forecast", async (req, res) => {
  try {
    const { commodity, region, periods } = req.body;

    if (!commodity || !region || !periods) {
      return res.status(400).json({ error: "Missing forecast parameters." });
    }

    const prompt = `
    You are an agricultural market forecasting assistant.
    Predict ${commodity} prices in ${region} for the next ${periods} months.
    Use realistic seasonal, economic, and weather reasoning.
    Return ONLY valid JSON:
    {
      "message": "short summary of trend",
      "forecast": [
        {"month": "YYYY-MM", "price": number}
      ]
    }`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const raw = completion.choices[0].message.content || "{}";
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    const json = JSON.parse(raw.slice(start, end + 1));

    res.json(json);
  } catch (err) {
    console.error("❌ Forecast Error:", err.message);
    res.status(500).json({ error: "Failed to generate forecast. Check API key or network." });
  }
});

// ===== Start Server =====
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
