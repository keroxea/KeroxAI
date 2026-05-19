import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Gemini Client Helper
function getGenAIClient(customApiKey?: string) {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("API Anahtarı bulunamadı. Lütfen Ayarlar > Secrets kısmından GEMINI_API_KEY'i tanımlayın veya kendi anahtarınızı girin.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/chat", async (req, res) => {
    try {
      const { persona, messages, model: requestedModel } = req.body;
      const customApiKey = req.headers['x-api-key'] as string;

      if (!persona || !messages) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Format messages for Gemini
      const chatHistory = messages.slice(0, -1).map((m: any) => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const lastMessage = messages[messages.length - 1].content;

      const model = requestedModel || "gemini-1.5-flash-8b";
      const ai = getGenAIClient(customApiKey);
      
      const response = await ai.models.generateContent({
        model,
        contents: [
          ...chatHistory,
          { role: 'user', parts: [{ text: lastMessage }] }
        ],
        config: {
          systemInstruction: persona.systemInstruction,
          temperature: persona.temperature || 1,
        }
      });

      const text = response.text || "";
      res.json({ content: text });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      
      // Check for quota exceeded error
      if (error.message?.includes("quota") || error.status === 429 || error.code === 429) {
        return res.status(429).json({ 
          error: "Keroxea'nın sunucuları şuan meşgul, biraz bekleyin ve tekrar deneyin veya hizmeti yeniden başlatın. İşe yaramazsa sol alttaki motor bölümünden motor değiştirerek farklı bir sunucu deneyebilirsiniz.",
          details: "RESOURCE_EXHAUSTED"
        });
      }

      res.status(500).json({ error: error.message || "Failed to generate response" });
    }
  });

  app.post("/api/generate-dataset", async (req, res) => {
    try {
      const { persona, count = 5, model: requestedModel } = req.body;
      const customApiKey = req.headers['x-api-key'] as string;

      if (!persona) {
        return res.status(400).json({ error: "Missing persona" });
      }

      const prompt = `Generate ${count} high-quality, diverse synthetic chat interactions for a dataset. 
      The Assistant name is ${persona.name}.
      The project creator is Keroxea.
      The Assistant personality traits: ${persona.description}.
      System Instructions for the Assistant: ${persona.systemInstruction}.
      
      Output ONLY a valid JSON array of objects. Each object must have "user" (input) and "assistant" (output) keys. 
      Ensure the assistant strictly follows the persona traits (e.g. cold, short answers, etc.).`;

      const model = requestedModel || "gemini-1.5-flash-8b";
      const ai = getGenAIClient(customApiKey);
      const response = await ai.models.generateContent({
        model,
        contents: prompt
      });
      const text = response.text || "";
      
      // Clean up potential markdown formatting and redundant text
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      const cleaned = jsonMatch ? jsonMatch[0] : text.replace(/```json/g, "").replace(/```/g, "").trim();
      
      try {
        const dataset = JSON.parse(cleaned);
        res.json({ dataset });
      } catch (parseError) {
        console.error("JSON Parse Error:", cleaned);
        throw new Error("Model valid bir JSON üretmedi. Lütfen tekrar deneyin.");
      }
    } catch (error: any) {
      console.error("Dataset Generation Error:", error);

      // Check for quota exceeded error
      if (error.message?.includes("quota") || error.status === 429 || error.code === 429) {
        return res.status(429).json({ 
          error: "Keroxea'nın sunucuları şuan meşgul, biraz bekleyin ve tekrar deneyin veya hizmeti yeniden başlatın. İşe yaramazsa sol alttaki motor bölümünden motor değiştirerek farklı bir sunucu deneyebilirsiniz.",
          details: "RESOURCE_EXHAUSTED"
        });
      }

      res.status(500).json({ error: error.message || "Failed to generate dataset" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
