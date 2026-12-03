import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// POST /api/gemini/discharge-summary
// Generates patient-friendly multilingual discharge instructions (English, Tamil, Hindi) + plain language summary
app.post("/api/gemini/discharge-summary", async (req, res) => {
  try {
    const { patientName, age, diagnosis, riskScore, topDrivers, medicationsCount, lengthOfStay, intervention } = req.body;
    const ai = getAiClient();

    const prompt = `You are a compassionate clinical communication AI for CareBridge AI.
Generate a plain-language discharge summary and patient-friendly multilingual discharge instructions in English, Tamil (தமிழ்), and Hindi (हिन्दी) for the following patient:
- Patient Name: ${patientName || "Arthur Pendelton"}
- Age: ${age || 72}
- Primary Diagnoses: ${diagnosis || "Type-2 Diabetes, Heart Failure, Medication Compliance Required"}
- Hospital Length of Stay: ${lengthOfStay || 9} days
- Active Medications: ${medicationsCount || 14}
- 30-Day Readmission Risk Score: ${riskScore || 89}%
- Top SHAP Risk Drivers: ${(topDrivers || ["Prior Admissions (4)", "Heart Failure", "Length of Stay (9d)", "Advanced Age (72)"]).join(", ")}
- Approved Care Plan Intervention: ${intervention || "48-Hour Follow-Up Call, Cardiology Review, and Pharmacist Medication Reconciliation"}

Make the instructions empathetic, crystal clear for an elderly patient and family caregiver, free of confusing medical jargon, and structured with actionable daily steps and red-flag symptoms.`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plainLanguageRiskExplanation: {
              type: Type.STRING,
              description: "Plain-language explanation of why the patient is at risk and how the care team will support them.",
            },
            english: {
              type: Type.STRING,
              description: "Patient-friendly discharge instructions in English with clear bullet points.",
            },
            tamil: {
              type: Type.STRING,
              description: "Patient-friendly discharge instructions in Tamil script (தமிழ்).",
            },
            hindi: {
              type: Type.STRING,
              description: "Patient-friendly discharge instructions in Hindi script (हिन्दी).",
            },
            reminders: {
              type: Type.OBJECT,
              properties: {
                sms: { type: Type.STRING },
                whatsapp: { type: Type.STRING },
                email: { type: Type.STRING },
                voiceScript: { type: Type.STRING },
              },
            },
          },
        },
      },
    });

    const jsonText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini discharge-summary error:", error);
    res.status(500).json({
      error: error?.message || "Failed to generate discharge summary with Gemini API.",
    });
  }
});

// POST /api/gemini/coordinator-assistant
// Care Coordinator Assistant for clinical Q&A, escalation drafting, and intervention tailoring
app.post("/api/gemini/coordinator-assistant", async (req, res) => {
  try {
    const { query, patientContext } = req.body;
    const ai = getAiClient();

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Patient Context: ${JSON.stringify(patientContext || {})}\n\nCare Coordinator Request: ${query}`,
      config: {
        systemInstruction:
          "You are CareBridge AI's Clinical Care Coordination Assistant. Provide concise, evidence-based, actionable guidance for nurses, doctors, and care coordinators managing 30-day hospital readmission risk. Always remind clinicians that final clinical decisions require physician sign-off.",
      },
    });

    res.json({ reply: response.text || "No response generated." });
  } catch (error: any) {
    console.error("Gemini coordinator-assistant error:", error);
    res.status(500).json({
      error: error?.message || "Failed to query CareBridge AI Assistant.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareBridge AI server running on http://localhost:${PORT}`);
  });
}

startServer();
