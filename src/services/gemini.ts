import { GoogleGenAI } from "@google/genai";
import { SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const searchWithGemini = async (query: string): Promise<SearchResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [{ text: query }]
        }
      ],
      tools: [
        { googleSearch: {} }
      ],
      config: {
        systemInstruction: `You are a helpful search assistant. 
        Your goal is to provide a comprehensive answer to the user's query based on the search results.
        Include a main answer and a list of relevant sources with titles, URLs, and brief snippets.
        Format your response as a JSON object with the following structure:
        {
          "answer": "The main answer in markdown format",
          "sources": [
            {
              "title": "Source Title",
              "url": "https://example.com",
              "snippet": "A brief summary of the source"
            }
          ]
        }
        Ensure the answer is detailed and well-formatted.`,
        responseMimeType: "application/json"
      }
    } as any);

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(resultText) as SearchResult;
  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};
