
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Analyzes a civic problem report using Gemini 3 Flash.
 * This provides severity levels and concise summaries for the community feed.
 */
export const analyzeReport = async (description, department) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this civic issue for the ${department} department: "${description}". 
      Assess severity (1-5), provide a 1-sentence public summary, and suggest a 1-word priority label (Low, Medium, High, Critical).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: { type: Type.NUMBER, description: "Scale 1-5" },
            summary: { type: Type.STRING, description: "One sentence summary" },
            priority: { type: Type.STRING, description: "Priority label" }
          },
          required: ["severity", "summary", "priority"]
        }
      }
    });
    
    // access .text as a property as per guidelines
    const jsonStr = response.text;
    return jsonStr ? JSON.parse(jsonStr) : null;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return {
      severity: 1,
      summary: description.substring(0, 100),
      priority: "Medium"
    };
  }
};
