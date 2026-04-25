import "dotenv/config";
import express from "express";
import multer from "multer";
import { PDFParse } from "pdf-parse";
import path from "path";
import Groq from "groq-sdk";

const upload = multer({ storage: multer.memoryStorage() });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));

// API route for PDF parsing and formatting
app.post("/api/parse-pdf", upload.single("document"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const fileBuffer = req.file.buffer;
    const parser = new PDFParse({ data: fileBuffer });
    const textResult = await parser.getText();
    let extractedText = textResult.text.trim();

    if (!extractedText) {
      return res.status(400).json({ error: "Could not extract text from document or document is empty." });
    }

    // Very simple chunking: trim to ~15000 chars to avoid exceeding Groq Llama 3 limits
    if (extractedText.length > 20000) {
      extractedText = extractedText.substring(0, 20000);
    }

    const question = req.body.question || "Summarize this document.";

    const prompt = `Context: ${extractedText} \n\n Question: ${question}
    
STRICT REQUIREMENTS:
- You MUST return a valid JSON object.
- Ensure any formulas or financial logic are returned in valid LaTeX format ($...$ for inline, $$...$$ for block).
- Follow all other structural constraints.`;

    const groqApiKey = req.body.groqApiKey || process.env.GROQ_API_KEY || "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";
    if (!groqApiKey) {
      return res.status(401).json({ error: { message: "GROQ_API_KEY environment variable is missing", code: "invalid_api_key" } });
    }
    const groq = new Groq({ apiKey: groqApiKey });

    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
    });

    const responseText = completion.choices[0]?.message?.content || "";

    res.json({ response: responseText, parsedText: extractedText });
  } catch (error: any) {
    console.error("Error processing document:", error);
    res.status(500).json({ error: error.message || "Failed to process document." });
  }
});

// Setup function for Vite middleware (only in dev, and only when run directly)
async function startViteAndListen() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vitePkg = "vite";
    const { createServer: createViteServer } = await import(/* @vite-ignore */ vitePkg);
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

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Only start the server natively if we are not running within Vercel's build/runtime
if (!process.env.VERCEL) {
  startViteAndListen();
}

export default app;
