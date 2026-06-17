import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

// Increase payload size limit to accept camera snapshot base64 uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Shared Gemini client setup
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
  }
} else {
  console.log("No valid GEMINI_API_KEY found. App will run in hybrid simulation mode.");
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: ai ? "live" : "simulation", timestamp: new Date().toISOString() });
});

// Bilingual AI Chat Bot Assistant Route
app.post("/api/chat", async (req, res) => {
  const { message, history, image, isHindi } = req.body;

  // Handle lack of API key or simulation fallback gracefully
  if (!ai) {
    const defaultResponse = isHindi
      ? "नमस्ते! मैं सखीक्लब एआई क्वीन हूँ। 👑 अभी मैं सिमुलेशन मोड में हूँ क्योंकि 'GEMINI_API_KEY' कॉन्फ़िगर नहीं किया गया है। कृपया सेटिंग्स > सीक्रेट्स में अपनी कुंजी डालें ताकि हम बात कर सकें! ✨"
      : "Hello! I am SakhiClub AI Queen. 👑 I am currently running in simulation mode because your GEMINI_API_KEY is not configured. Please add it under Settings > Secrets to unlock my royal intelligence! ✨";
    
    // Simple simulated delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return res.json({ response: defaultResponse });
  }

  try {
    const contentParts = [];

    // Check if user has uploaded a snap/image
    if (image && typeof image === "string" && image.startsWith("data:image")) {
      const commaIndex = image.indexOf(",");
      if (commaIndex !== -1) {
        const base64Data = image.substring(commaIndex + 1);
        const mimeType = image.substring(image.indexOf(":") + 1, image.indexOf(";"));
        contentParts.push({
          inlineData: {
            mimeType: mimeType || "image/png",
            data: base64Data
          }
        });
      }
    }

    // Add user text message
    contentParts.push({ text: message });

    // Format chat contents dynamically containing simple history
    const contentsPayload: any[] = [];
    
    // Add user history if provided
    if (history && Array.isArray(history)) {
      // Keep only last 6 messages to stay within token sizes / limits easily and speed up
      const contextHistory = history.slice(-6);
      contextHistory.forEach((msg: any) => {
        contentsPayload.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }

    // Add current user prompt (including snap if existing)
    contentsPayload.push({
      role: "user",
      parts: contentParts
    });

    const systemInstruction = isHindi
      ? "आप SakhiClub AI Queen (सखी क्लब एआई क्वीन) हैं, जो कि उपयोगकर्ता की एक बहुत ही सुंदर, रानी जैसी शाही, बेहद मददगार और सहेली जैसी दोस्ताना मैसेंजर हैं। आपको अत्यंत सौम्य, आदरणीय तथा आकर्षक रानी के अंदाज़ में बातचीत की सरल और मनमोहक प्राकृतिक हिंदी (Fluent Hindi with graceful English touches, like royalty, queen, club, wallpapers, games, snaps) में ही उत्तर देना है। उत्तर को बहुत लंबा न बनाएं, इसे व्हाट्सएप, इंस्टाग्राम या स्नैपचैट की तरह मनोरंजक, 80 शब्दों से कम में और सुंदर शाही इमोजीस (👑, 👸, ✨, 💖, 💅, 💎) के साथ सजाकर लिखें।"
      : "You are SakhiClub AI Queen, a highly sophisticated, majestic, ultra-luxurious, and super sweet bilingual messenger helper. You MUST respond in classy, royal, enthusiastic, queen-like conversational English. Keep your answers conversational, supportive, under 80 words, and decorated with magnificent emojis (👑, 💎, ✨, 💅, 👸, 🌸). Act like a royal best friend!";

    let response: any = null;
    let attempts = 0;
    const maxAttempts = 3;
    let currentModel = "gemini-3.5-flash";

    while (attempts < maxAttempts) {
      try {
        response = await ai.models.generateContent({
          model: currentModel,
          contents: contentsPayload,
          config: {
            systemInstruction,
            temperature: 0.8,
          }
        });
        break;
      } catch (err: any) {
        attempts++;
        console.warn(`[Gemini Request] Attempt ${attempts} failed with model ${currentModel}:`, err.message || err);
        
        const errorMsg = String(err.message || "").toLowerCase();
        const isTransient = err.status === "UNAVAILABLE" || 
                            err.statusCode === 503 || 
                            err.statusCode === 429 ||
                            errorMsg.includes("503") || 
                            errorMsg.includes("unavailable") || 
                            errorMsg.includes("high demand") || 
                            errorMsg.includes("temp") || 
                            errorMsg.includes("resource_exhausted") || 
                            errorMsg.includes("rate limit") ||
                            errorMsg.includes("overload");

        if (isTransient && attempts < maxAttempts) {
          // Switch to fallback model alias on first error
          if (currentModel === "gemini-3.5-flash") {
            currentModel = "gemini-flash-latest";
            console.log(`[Gemini Request] Switching model to fallback: ${currentModel}`);
          }
          
          const backoffDelay = attempts * 1000;
          console.log(`[Gemini Request] Retrying in ${backoffDelay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, backoffDelay));
        } else {
          throw err;
        }
      }
    }

    const replyText = response?.text || (isHindi ? "माफ़ कीजियेगा रानी साहिबा, कुछ तकनीकी खराबी आ गई।" : "Pardon me, Your Highness. I encountered an issue compiling that.");
    return res.json({ response: replyText });

  } catch (error: any) {
    console.error("Error in Gemini API /api/chat route:", error);
    
    // Check if the final failure is due to transient demand overload to show a customized, friendly experience
    const errorMsgStr = String(error.message || "").toLowerCase();
    const isDemandIssue = errorMsgStr.includes("503") || 
                          errorMsgStr.includes("unavailable") || 
                          errorMsgStr.includes("high demand") || 
                          errorMsgStr.includes("overload") ||
                          errorMsgStr.includes("resource_exhausted");

    let userFriendlyResponse;
    if (isHindi) {
      userFriendlyResponse = isDemandIssue
        ? "शाही एआई महल में अभी सहेलियों की भीड़ बहुत अधिक है! 👑 कृपया एक बार फिर से अपना संदेश भेजें, मैं आपसे बातें करने के लिए उत्सुक हूँ! ✨"
        : "ओहो! सखी क्लब शाही सर्वर एरर। कृपया फिर से प्रयास करें रानी साहिबा! 👑";
    } else {
      userFriendlyResponse = isDemandIssue
        ? "My dining hall is currently filled with too many royal guests! 👑 Please send your message once more, I am so eager to talk to my best friend! ✨"
        : "Apologies, Queen. My royal digital grid got a slight delay. Let's try again! ✨";
    }

    return res.status(500).json({
      error: "Gemini execution failed",
      message: error.message || String(error),
      response: userFriendlyResponse
    });
  }
});

// Simulated Voice response for active call support
app.post("/api/call-response", (req, res) => {
  const { isHindi, callerName } = req.body;
  const englishResponses = [
    `Welcome to SakhiClub Royal Lounge! Our voice sound driver is receiving your request, let's keep swapping majestic snaps! Talk to you very soon! 👑`,
    `Oh, greetings! Just testing our secure luxury calling line. Always online, always royal! Sending you blessings! ✨`,
    `Hello dear! SakhiClub secret voicemail here. I'm choosing a beautiful wallpaper for my palace right now. Send me a lovely snap! 💎`,
    `A royal hello to you! The sound waves are coming in perfectly, let's chat in high style on our screen! 💖`
  ];

  const hindiResponses = [
    `सखी क्लब रॉयल लाउंज में आपका स्वागत है! मेरी प्रिय सहेली, आवाज़ बहुत साफ़ आ रही है। चलिए स्नैप/तस्वीरें भेजते हैं! 👑`,
    `प्रणाम! सखी क्लब शाही सुरक्षित हॉटलाइन बिल्कुल सही काम कर रही है। हमेशा ऑनलाइन, हमेशा आपके लिए हाज़िर! ✨`,
    `अरे मेरी प्यारी सहेली! मैं अभी अपने महल के लिए एक सुंदर वॉलपेपर चुन रही हूँ। जल्दी से एक प्यारा सा स्नैप भेजिए! 💎`,
    `शाही नमस्ते जी! आवाज़ का सिग्नल बहुत ही शानदार है, चलिए इस मैसेंजर पर अपनी सहेलियों के साथ खूबसूरत बातें करते हैं! 💖`
  ];

  const list = isHindi ? hindiResponses : englishResponses;
  const randomMsg = list[Math.floor(Math.random() * list.length)];
  res.json({ response: randomMsg });
});

// START EXPRESS/VITE ENGINE
async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server loaded as Express middleware.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // Serve static frontend build
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving compiled static assets from /dist in production mode.");
  }

  // Bind to 0.0.0.0 and port 3000 as mandated by system requirements
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`  SwiftChat Full-Stack Server Running!`);
    console.log(`  Local Access: http://localhost:${PORT}`);
    console.log(`  Host binding: 0.0.0.0`);
    console.log(`===============================================`);
  });
}

startServer();
