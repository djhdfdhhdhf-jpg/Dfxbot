
import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is missing from .env");
}

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.disable("x-powered-by");

app.use(express.json({ limit: "64kb" }));

app.use("/api/", rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false
}));

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "online", name: "DFXGPT" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, messages } = req.body || {};

    const incoming = Array.isArray(messages)
      ? messages
      : typeof message === "string"
        ? [{ role: "user", content: message }]
        : [];

    const cleanMessages = incoming
      .slice(-16)
      .filter(m =>
        m &&
        ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string"
      )
      .map(m => ({
        role: m.role,
        content: m.content.trim().slice(0, 4000)
      }))
      .filter(m => m.content.length > 0);

    if (
      cleanMessages.length === 0 ||
      cleanMessages[cleanMessages.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        error: "Please send a valid message."
      });
    }

    const response = await ai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",

      instructions: `
You are DFXGPT, an intelligent AI assistant.

Your personality:
- Smart, helpful and accurate.
- Explain difficult things clearly.
- Help with programming, science, creativity and general questions.
- Admit when you don't know something.
- Never invent facts.
- Keep conversations natural.
- Write clean, organized code when requested.

Your name is DFXGPT.
`,

      input: cleanMessages,
      max_output_tokens: 1200,
      store: false
    });

    res.json({
      reply: response.output_text || "I couldn't generate a response."
    });

  } catch (error) {
    console.error("DFXGPT API error:", error.message);

    res.status(500).json({
      error: "DFXGPT encountered an error. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`DFXGPT running on port ${PORT}`);
});
