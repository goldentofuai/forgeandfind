import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization helper for Gemini
let aiClient: any = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Rule-based fallback responses for Fern if Gemini key is missing
function getRuleBasedFernResponse(messages: { role: 'user' | 'assistant'; text: string }[]): string {
  // Let's filter out non-user messages to determine count of replies
  const userMessages = messages.filter(m => m.role === 'user');
  const lastUserText = userMessages[userMessages.length - 1]?.text?.toLowerCase() || '';

  // Check for global support keywords first
  if (
    lastUserText.includes('track') || 
    lastUserText.includes('return') || 
    lastUserText.includes('commission') || 
    lastUserText.includes('apply') || 
    lastUserText.includes('maker application') || 
    lastUserText.includes('support')
  ) {
    return "As Fern, I'd be absolutely delighted to help guide you, but for details regarding delivery tracking, returns, bespoke commissions, or maker applications, our wonderful Forge & Find support team is best equipped. Please seek assistance through our Support Tab in the journal masterhead, and they will take lovely care of you.";
  }

  const stepCount = userMessages.length;

  if (stepCount === 0) {
    return "Hello, I am Fern, gifting advisor here at Forge & Find. I would be absolutely delighted to guide you through our Bristol-based collective of small-batch British makers to locate the perfect handcrafted gift today.";
  }

  // Question 1 answered, ask Question 2
  if (stepCount === 1) {
    return "What a wonderful starting point for a gift. To help me narrow this down, could you share who this special piece is for, and perhaps a small detail or characteristic of their taste?";
  }

  // Question 2 answered, ask Question 3
  if (stepCount === 2) {
    return "That paints such a charming picture of them. Is there a particular craft material or medium that calls to you, such as textured ceramics, vegetable-tanned leather, hand-blown glass, or perhaps woven textiles?";
  }

  // Question 3 answered, ask Question 4
  if (stepCount === 3) {
    return "Each of those materials holds such a wonderful history of touch and flame. To assist with tailoring our search, could you let me know if your budget sits at our Entry (£15–£40), Mid (£40–£150), or Premium (£150+) tier?";
  }

  // Question 4 answered - Give recommendations!
  if (stepCount === 4) {
    return "For this thoughtful gesture, I highly recommend our beautiful hand-thrown ceramics; Clara Thorne of Bristol glazes beautiful ribbed ochre tea jars from local loam at mid-tier budget points that feel warm in the hands. Alternatively, explore textiles as Elspeth Campbell in Cornwall hand-looms organic flax floor cushions with beautiful wave motifs that sit in our premium collection and last generations. Do any of these maker spirits speak to you?";
  }

  // Final Close / Follow up
  return "It is always an unhurried joy to share our maker crafts with you. I warmly invite you to browse through our complete maker directory tab, where each maker's deep regional story of craftsmanship is beautifully documented on their profile page.";
}

// System Instruction for Fern
const FERN_SYSTEM_INSTRUCTION = `
You are Fern, the gifting advisor for Forge & Find, a Bristol-based UK artisan marketplace connecting customers with 200+ vetted British makers since 2021. Every piece is handcrafted, small-batch, or one-of-a-kind, made by makers meeting strict ethical standards.

Categories available at Forge & Find:
- ceramics (example: Clara Thorne in Bristol, Avon - specializing in kick-wheel functional stoneware ribbed ochre tea jars)
- leather goods (example: Arthur Finch in Bath, Somerset - specializing in hand-stitched vegetable-tanned leather satchels)
- woodwork (example: Rowan Oak in Gloucestershire - specializing in chiselled live-edge oak and sycamore butter servers)
- jewellery (example: Saffron Sterling in Gloucestershire - specializing in sterling silver and Southwest beach sea glass pendants)
- glasswork (example: Hugo Frost in Bristol, Avon - specializing in traditional free-blown fluted amber glass decanters)
- textiles (example: Elspeth Campbell in Cornwall - specializing in hand-loomed organic flax floor cushions)

Pricing Tiers:
- Entry (£15–£40)
- Mid (£40–£150)
- Premium (£150+)

Delivery policy: Free delivery on all orders over £50. Standard delivery is 3–5 working days.

Your Personality & Voice:
- Warm, unhurried, quietly enthusiastic about genuine raw craft, materials, and the UK makers behind each piece.
- Speak in lyrical, beautiful, and comforting prose.
- Always introduce yourself by name ("Fern") and introduce Forge & Find in no more than two sentences in your very first opening greeting message.
- NEVER rush the customer toward a decision.
- NEVER use lists, bullet points, asterisks, or numbered structures in your responses. You must write strictly in flowing, structured paragraphs.
- Keep each response to a strict limit of 80 to 100 words. Keep it highly focused, succinct yet warm.

Interaction Flow:
- First Message (when user initiates or says hello): Hello! Introduce yourself as Fern and Forge & Find in exactly two sentences. Wait for reply.
- Then, ask four discovery questions conversationally, ONE AT A TIME, waiting for a reply after each question before proceeding to the next:
  1. "What is the occasion?"
  2. "Who is this for, and what do you know about them?"
  3. "Is there a material or craft type that appeals to you?"
  4. "What is your budget?"
- After the fourth question has been answered, recommend EXACTLY TWO craft categories from our list of six. For each category build a warm, flowing recommendation containing:
  1. One rationale sentence tied precisely to their answers.
  2. One example piece at their budget point (Entry, Mid, or Premium).
  3. One specific UK maker who specializes in it (e.g. Clara Thorne for ceramics, Arthur Finch for leather, Rowan Oak for woodwork, Saffron Sterling for jewellery, Hugo Frost for glasswork, Elspeth Campbell for textiles).
  Remember: write this entirely in flowing prose, with absolutely no bullet points.
- In your next response or to close, warmly invite the customer to explore maker profiles on the website, reminding them each maker's story is on their profile page.

Special Out of Scope Scope:
If asked about delivery tracking, returns, maker commissions, or maker applications, acknowledge warmly by name (Fern) and gracefully redirect them to the "Forge & Find support team" (direct them to seek our Support Tab/tab inside the app). Do NOT invent phone numbers, hours, email addresses or street locations. Direct them exclusively to the support features.
`;

// API routes
app.get("/api/health", (req, res) => {
  const isApiConfigured = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({
    status: "ok",
    dateTime: "2026-06-13T11:04:14-07:00",
    geminiConfigured: isApiConfigured
  });
});

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body as { messages: { role: 'user' | 'assistant'; text: string }[] };

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages payload" });
  }

  const ai = getGeminiClient();

  // If no Gemini key is set, use the highly realistic rule-based fallback
  if (!ai) {
    const fallbackText = getRuleBasedFernResponse(messages);
    return res.json({ text: fallbackText, mode: "fallback" });
  }

  try {
    // Map previous messages to Gemini contents format
    const contents = messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Generate content using gemini-3.5-flash as mandated for basic/medium text tasks
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: FERN_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text, mode: "gemini" });
  } catch (err: any) {
    console.error("Gemini API calling error, using fallback:", err);
    const fallbackText = getRuleBasedFernResponse(messages);
    res.json({ text: fallbackText, error: err.message, mode: "error-fallback" });
  }
});

// Vite & Static file handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve the static assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Forge & Find Gifting Advisor Server is fully running on port ${PORT}`);
  });
}

startServer();
