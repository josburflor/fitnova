import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getGeminiResponse = async (prompt: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) => {
  try {
    // Combine history and current prompt into contents
    const contents = [
      ...history,
      { role: "user", parts: [{ text: prompt }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        tools: [
          { googleSearch: {} },
        ],
        systemInstruction: "Eres un AI Coach experto en fitness, nutrición y motivación. Tu tono es profesional, motivador y cercano. Responde siempre en español. Utiliza la búsqueda de Google para proporcionar información actualizada sobre gimnasios, eventos deportivos o consejos de salud si es necesario.",
      }
    });

    return response.text || "Lo siento, no he podido generar una respuesta.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Lo siento, he tenido un problema técnico. ¿Podrías repetirme eso?";
  }
};
