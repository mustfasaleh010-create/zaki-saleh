import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Use the API key provided by the user
const GEMINI_API_KEY = "AIzaSyC7o7ddD7FHGwG3NdhjjObgFHZ9nT8iQ_k";

app.use(express.json());

// API route for Yaqeen AI
app.post("/api/ai", async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "Missing Gemini API Key" });
    }

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    
    // Convert history if needed (SDK expects parts: [{ text: "..." }])
    const formattedHistory = (history || [])
      .filter((m: any) => (m.parts && m.parts[0]?.text) || m.content)
      .map((m: any) => ({
        role: (m.role === 'assistant' || m.role === 'model') ? 'model' : 'user',
        parts: Array.isArray(m.parts) ? m.parts : [{ text: m.content || "" }]
      }));

    const chat = ai.chats.create({
      model: "gemini-3-flash-preview", 
      history: formattedHistory,
      config: {
        systemInstruction: "أنت مساعد إسلامي ذكي ومؤدب ومثقف. تجيب على الأسئلة الدينية بناءً على القرآن الكريم والسنة النبوية بوسطية واعتدال. استخدم لغة عربية فصيحة وسهلة الفهم. دائماً ابدأ بالسلام أو التحية المناسبة. إذا كان السؤال خارج النطاق الديني، حاول ربطه بحكمة إسلامية أو اعتذر بلباقة. تذكر المحادثة السابقة وأجب بناءً عليها إذا طلب المستخدم ذلك (مثل 'اختصر الإجابة السابقة').",
      }
    });

    // sendMessage expects an object with a 'message' property in this SDK
    const result = await chat.sendMessage({ message: message });
    const responseText = result.text;
    
    res.json({ text: responseText });
  } catch (error: any) {
    console.error("AI Error:", error);
    res.status(500).json({ error: error.message || "حدث خطأ أثناء معالجة الطلب" });
  }
});

async function startServer() {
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
