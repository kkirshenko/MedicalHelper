import express from "express";
import cors from "cors";
import OpenAI from "openai";
import pg from "pg";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { classifyMedicalText } from "./classifier.mjs";
import swaggerUi from "swagger-ui-express";
import openapiSpec from "./openapi.mjs";

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT || 3000);
const apiKey = process.env.YANDEX_API_KEY;
const projectId = process.env.YANDEX_PROJECT_ID;
const agentId = process.env.YANDEX_AGENT_ID || "fvtstq2dlehup1mgu1jf";
const jwtSecret = process.env.JWT_SECRET;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = apiKey ? new OpenAI({
  apiKey,
  baseURL: "https://ai.api.cloud.yandex.net/v1",
  defaultHeaders: projectId ? { "OpenAI-Project": projectId } : undefined
}) : null;

app.use(cors());
app.use(express.json({ limit: "96kb" }));

// Interactive API documentation for local development and manual endpoint testing.
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec, {
  customSiteTitle: "Medical Helper API — Swagger",
  swaggerOptions: { persistAuthorization: true }
}));
app.get("/api/openapi.json", (_req, res) => res.json(openapiSpec));

const JSON_INSTRUCTION = `
Верни результат ТОЛЬКО как валидный JSON без markdown и без дополнительных пояснений.
Формат:
{"summary":"краткое безопасное резюме","possibleConditions":["до 4 возможных причин или направлений"],"specialists":[{"name":"название специалиста","reason":"почему обратиться"}],"questions":["до 5 новых уточняющих вопросов"],"urgency":"routine" | "soon" | "urgent","emergencyWarning":"предупреждение об экстренности или пустая строка","disclaimer":"предупреждение о том, что AI может ошибаться и это не диагноз"}
Не ставь диагноз, не назначай лекарства или дозировки. Если есть признаки потенциально опасного состояния, укажи их в emergencyWarning и используй urgency="urgent".
`;

function normalizeResult(value) {
  return {
    summary: String(value?.summary || ""),
    possibleConditions: Array.isArray(value?.possibleConditions) ? value.possibleConditions.slice(0, 4).map(String) : [],
    specialists: Array.isArray(value?.specialists) ? value.specialists.slice(0, 5).map(item => ({ name: String(item?.name || "Врач общей практики"), reason: String(item?.reason || "") })) : [],
    questions: Array.isArray(value?.questions) ? value.questions.slice(0, 5).map(String) : [],
    urgency: ["routine", "soon", "urgent"].includes(value?.urgency) ? value.urgency : "soon",
    emergencyWarning: value?.emergencyWarning ? String(value.emergencyWarning) : "",
    disclaimer: String(value?.disclaimer || "AI может ошибаться. Ответ не является диагнозом и не заменяет консультацию врача.")
  };
}

function conversationToInput(conversation, input) {
  const safe = Array.isArray(conversation) ? conversation.slice(-12) : [];
  const history = safe.map(message => {
    const role = message.role === "assistant" ? "Медицинский помощник" : "Пользователь";
    const content = message.role === "assistant" && message.result ? JSON.stringify(message.result) : String(message.content || "");
    return `${role}: ${content}`;
  }).join("\n\n");
  return history ? `${JSON_INSTRUCTION}\n\nПредыдущая история диалога:\n${history}\n\nНовое сообщение пользователя:\n${input}` : `${JSON_INSTRUCTION}\n\nНовое сообщение пользователя:\n${input}`;
}

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: "14d" });
}

function requireAuth(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
  try {
    if (!token) throw new Error("missing token");
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "Войдите в аккаунт, чтобы продолжить." });
  }
}

function optionalAuth(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
  if (!token) return next();
  try { req.user = jwt.verify(token, jwtSecret); return next(); }
  catch { return res.status(401).json({ error: "Сессия истекла. Войдите в аккаунт повторно." }); }
}

function validEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

app.get("/health", (_req, res) => res.json({ ok: true, configured: Boolean(apiKey && projectId && agentId), database: true, provider: "yandex-agent", agentId }));

app.post("/api/auth/register", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!validEmail(email)) return res.status(400).json({ error: "Введите корректный email." });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ error: "Пароль должен содержать от 8 до 128 символов." });
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query("INSERT INTO users(email, password_hash) VALUES($1, $2) RETURNING id, email, created_at", [email, passwordHash]);
    const user = result.rows[0];
    return res.status(201).json({ token: signToken(user), user: { id: user.id, email: user.email } });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "Аккаунт с таким email уже существует." });
    console.error("Registration error:", error);
    return res.status(500).json({ error: "Не удалось создать аккаунт." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!validEmail(email) || !password) return res.status(400).json({ error: "Введите email и пароль." });
  try {
    const result = await pool.query("SELECT id, email, password_hash FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ error: "Неверный email или пароль." });
    return res.json({ token: signToken(user), user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Не удалось выполнить вход." });
  }
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  const result = await pool.query("SELECT id, email, created_at FROM users WHERE id = $1", [req.user.sub]);
  if (!result.rowCount) return res.status(401).json({ error: "Аккаунт не найден." });
  res.json({ user: { id: result.rows[0].id, email: result.rows[0].email } });
});

app.get("/api/chats", requireAuth, async (req, res) => {
  const result = await pool.query("SELECT id, title, messages, created_at AS \"createdAt\", updated_at AS \"updatedAt\" FROM chats WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 100", [req.user.sub]);
  res.json({ chats: result.rows });
});

app.post("/api/chats", requireAuth, async (req, res) => {
  const title = String(req.body?.title || "Медицинский диалог").slice(0, 120);
  const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-200) : [];
  if (!messages.length) return res.status(400).json({ error: "Нельзя сохранить пустой диалог." });
  const result = await pool.query("INSERT INTO chats(user_id, title, messages) VALUES($1, $2, $3::jsonb) RETURNING id, title, messages, created_at AS \"createdAt\", updated_at AS \"updatedAt\"", [req.user.sub, title, JSON.stringify(messages)]);
  res.status(201).json({ chat: result.rows[0] });
});

app.put("/api/chats/:id", requireAuth, async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-200) : [];
  const title = String(req.body?.title || "Медицинский диалог").slice(0, 120);
  if (!messages.length) return res.status(400).json({ error: "Нельзя сохранить пустой диалог." });
  const result = await pool.query("UPDATE chats SET title=$1, messages=$2::jsonb, updated_at=NOW() WHERE id=$3 AND user_id=$4 RETURNING id, title, messages, created_at AS \"createdAt\", updated_at AS \"updatedAt\"", [title, JSON.stringify(messages), req.params.id, req.user.sub]);
  if (!result.rowCount) return res.status(404).json({ error: "Диалог не найден." });
  res.json({ chat: result.rows[0] });
});

app.delete("/api/chats", requireAuth, async (req, res) => {
  await pool.query("DELETE FROM chats WHERE user_id=$1", [req.user.sub]);
  res.json({ ok: true });
});

app.post("/api/classify", optionalAuth, async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: "Введите текст обращения." });
  if (text.length > 6000) return res.status(413).json({ error: "Текст слишком длинный (максимум 6000 символов)." });
  try {
    const classification = await classifyMedicalText(text);
    if (req.user?.sub) await pool.query(
      "INSERT INTO classification_results(user_id, source_text, categories, scores, model) VALUES($1, $2, $3, $4::jsonb, $5)",
      [req.user.sub, text, classification.categories, JSON.stringify(classification.scores), classification.model]
    );
    return res.json({ ...classification, saved: Boolean(req.user?.sub) });
  } catch (error) {
    console.error("Classification error:", error);
    return res.status(503).json({ error: "Модель классификации пока недоступна. Повторите попытку позже." });
  }
});

app.get("/api/classifications", requireAuth, async (req, res) => {
  const result = await pool.query("SELECT id, source_text AS text, categories, scores, model, created_at AS \"createdAt\" FROM classification_results WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50", [req.user.sub]);
  res.json({ classifications: result.rows });
});

app.post("/api/medical", async (req, res) => {
  if (!apiKey) return res.status(503).json({ error: "YANDEX_API_KEY is not configured on the server." });
  if (!projectId) return res.status(503).json({ error: "YANDEX_PROJECT_ID is not configured on the server." });
  const input = typeof req.body?.input === "string" ? req.body.input.trim() : "";
  if (!input) return res.status(400).json({ error: "input is required" });
  if (input.length > 6000) return res.status(413).json({ error: "input is too long" });
  try {
    const response = await client.responses.create({
      prompt: { id: agentId },
      input: conversationToInput(req.body?.conversation, input),
      tools: [{ type: "web_search", filters: { allowed_domains: [] }, search_context_size: "medium" }]
    });
    const output = response.output_text?.trim();
    if (!output) return res.status(502).json({ error: "Yandex Agent returned an empty response" });
    let parsed;
    try { parsed = JSON.parse(output); }
    catch {
      console.error("Yandex Agent returned non-JSON output:", output);
      return res.status(502).json({ error: "Yandex Agent returned an invalid structured response" });
    }
    return res.json({ ...normalizeResult(parsed), responseId: response.id || null });
  } catch (error) {
    console.error("Yandex Agent request error:", error);
    return res.status(502).json({ error: error?.message || "Unable to reach Yandex AI Studio Agent" });
  }
});

async function start() {
  if (!jwtSecret || jwtSecret.length < 32) throw new Error("JWT_SECRET must be configured and contain at least 32 characters.");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      email VARCHAR(254) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS chats (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(120) NOT NULL,
      messages JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS chats_user_updated_idx ON chats(user_id, updated_at DESC);
    CREATE TABLE IF NOT EXISTS classification_results (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      source_text TEXT NOT NULL,
      categories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
      scores JSONB NOT NULL DEFAULT '{}'::jsonb,
      model TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS classification_results_user_created_idx ON classification_results(user_id, created_at DESC);
  `);
  app.listen(port, "0.0.0.0", () => console.log(`Medical Helper API listening on :${port}; provider=yandex-agent; agent=${agentId}`));
}
start().catch(error => { console.error("API startup failed:", error); process.exit(1); });
