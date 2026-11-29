import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { analyzeImage, generateRecipes, generateCookRecipes, suggestSubstitutes, askAssistant, AppError } from "./ai.js";

const app = express();
const PORT = process.env.PORT || 5000;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Behind a host like Render there is a proxy in front of the app; this makes req.ip the real visitor address.
app.set("trust proxy", 1);

// FRONTEND_URL (set when deployed) = the address(es) of your website; only they may call this API.
// Left empty on your own computer, so local development works exactly as before.
const FRONTEND_URLS = (process.env.FRONTEND_URL || "")
  .split(",").map((u) => u.trim().replace(/\/$/, "")).filter(Boolean);
app.use(cors(FRONTEND_URLS.length ? { origin: FRONTEND_URLS } : undefined));
app.use(express.json({ limit: "1mb" }));

// Simple per-visitor limit so a public backend cannot use up your Gemini quota (30 AI requests / 10 minutes).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = Number(process.env.RATE_LIMIT_MAX) || 30;
const hits = new Map();
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.reset < now) hits.delete(k); }, 60 * 1000).unref();
app.use("/api", (req, res, next) => {
  const now = Date.now();
  const rec = hits.get(req.ip);
  if (!rec || rec.reset < now) { hits.set(req.ip, { count: 1, reset: now + WINDOW_MS }); return next(); }
  if (++rec.count > MAX_HITS)
    return res.status(429).json({ error: "You've made a lot of requests in a short time. Please wait a few minutes and try again.", code: "RATE_LIMIT" });
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype))
      return cb(new AppError("Invalid image format. Please upload a JPG, JPEG, PNG or WEBP image.", 400, "BAD_FORMAT"));
    cb(null, true);
  },
});

app.get("/", (req, res) => res.json({ status: "SafeBite AI backend is running" }));

app.post("/api/analyze", upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError("No image received. Please choose an image first.", 400, "NO_FILE");
    const analysis = await analyzeImage(req.file.buffer, req.file.mimetype);
    res.json({ analysis });
  } catch (e) { next(e); }
});

app.post("/api/recipes", async (req, res, next) => {
  try {
    const a = req.body?.analysis;
    if (!a || typeof a.foodName !== "string" || !Array.isArray(a.ingredients))
      throw new AppError("Missing food analysis. Please analyse an image first.", 400, "BAD_REQUEST");
    res.json(await generateRecipes(a, req.body?.preferences));
  } catch (e) { next(e); }
});

// What Can I Cook? - recipes from ingredients typed in by the user.
app.post("/api/cook", async (req, res, next) => {
  try {
    res.json(await generateCookRecipes(req.body?.ingredients, req.body?.preferences));
  } catch (e) { next(e); }
});

// Ingredient substitution for one ingredient of a recipe.
app.post("/api/substitute", async (req, res, next) => {
  try {
    const { recipe, ingredient, reason, preferences } = req.body || {};
    if (!recipe || typeof ingredient !== "string")
      throw new AppError("Please choose an ingredient from the recipe.", 400, "BAD_REQUEST");
    res.json(await suggestSubstitutes({ recipe, ingredient, reason, preferences }));
  } catch (e) { next(e); }
});

// Ask SafeBite AI - food assistant chat.
app.post("/api/chat", async (req, res, next) => {
  try {
    res.json(await askAssistant({
      messages: req.body?.messages,
      context: req.body?.context,
      preferences: req.body?.preferences,
    }));
  } catch (e) { next(e); }
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE"
      ? "The image is larger than 10 MB. Please upload a smaller image."
      : "Upload failed. Please try again.";
    return res.status(400).json({ error: msg, code: err.code });
  }
  if (err instanceof AppError) return res.status(err.status).json({ error: err.message, code: err.code });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server. Please try again.", code: "SERVER_ERROR" });
});

app.listen(PORT, () => {
  console.log(`SafeBite AI backend running at http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here")
    console.warn("WARNING: GEMINI_API_KEY is missing. Create backend/.env (see .env.example).");
});
