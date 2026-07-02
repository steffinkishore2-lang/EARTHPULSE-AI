import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  // AI Insights API
  app.post("/api/insights", async (req, res) => {
    try {
      const { climateData } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API key not configured" });
      }

      const prompt = `
        As a Climate Intelligence AI, analyze this dataset and provide 5 high-impact, professional insights.
        Focus on:
        1. Highest Temperature Growth trends.
        2. Most Sustainable country patterns.
        3. Carbon emission hotspots.
        4. Renewable energy transition velocity.
        5. Urgent climate action priorities.

        Dataset Summary: ${JSON.stringify(climateData)}

        Format the response as a JSON array of objects with 'title', 'category' (e.g., 'Sustainabilty', 'Risk', 'Trend'), and 'content' fields. 
        Only return the JSON.
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      
      const jsonMatch = text.match(/\[.*\]/s);
      const insights = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      
      res.json(insights);
    } catch (error) {
      console.error("AI Insight Error:", error);
      res.status(500).json({ error: "Failed to generate AI insights" });
    }
  });

  // Region Analysis API
  app.post("/api/region-analysis", async (req, res) => {
    try {
      const { country, history } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API key not configured" });
      }

      const prompt = `
        As a Senior Climate Scientist, provide a deep territory-specific analysis for ${country}.
        Based on this historical data: ${JSON.stringify(history)}
        
        Provide:
        1. Territorial Risk Profile (High/Med/Low).
        2. Primary Climatic Stressor (e.g., Coastal Flooding, Extreme Heat, Drought).
        3. Policy Recommendation (A short, strategic advice).
        4. Predictive Outlook for 2030 (Based on current trajectory).

        Format the response as a single concise JSON object with these fields: 'riskProfile', 'primaryStressor', 'recommendation', 'outlook'.
        Only return the JSON.
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonMatch = text.match(/\{.*\}/s);
      const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      
      res.json(analysis);
    } catch (error) {
      console.error("Region Analysis Error:", error);
      res.status(500).json({ error: "Failed to generate region analysis" });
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
    console.log(`EarthPulse AI running on http://localhost:${PORT}`);
  });
}

startServer();
