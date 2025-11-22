
import { GoogleGenAI, Type } from "@google/genai";
import { TranscriptItem, CallSummaryData, QuizQuestion, ChatMessage } from "../types";

const getAI = () => {
  if (!import.meta.env.VITE_GEMINI_API_KEY) throw new Error("API Key missing");
  return new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
};

export const generateCallSummary = async (
  transcript: TranscriptItem[]
): Promise<CallSummaryData> => {
  const ai = getAI();
  
  const conversationText = transcript
    .map((t) => `${t.role.toUpperCase()}: ${t.text}`)
    .join("\n");

  const prompt = `
    You are an expert sales coach for "Crevancy", an influencer marketing agency.
    Analyze the following sales call transcript between a Crevancy agent (User) and a Brand Owner (Model).
    
    Transcript:
    ${conversationText}
    
    Provide a structured evaluation.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER, description: "A score out of 100 for the agent's performance." },
          strengths: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of 2-3 things the agent did well."
          },
          weaknesses: {
             type: Type.ARRAY, 
             items: { type: Type.STRING },
             description: "List of 2-3 things the agent needs to improve."
          },
          keyTakeaways: { type: Type.STRING, description: "A one sentence summary of the call outcome." },
          coachingTip: { type: Type.STRING, description: "One actionable tip for the next call." }
        },
        required: ["score", "strengths", "weaknesses", "keyTakeaways", "coachingTip"]
      }
    }
  });

  const jsonText = response.text;
  if (!jsonText) throw new Error("Failed to generate summary");
  
  return JSON.parse(jsonText) as CallSummaryData;
};

export const generateQuiz = async (transcript: TranscriptItem[]): Promise<QuizQuestion[]> => {
  const ai = getAI();
  const conversationText = transcript.map((t) => `${t.role.toUpperCase()}: ${t.text}`).join("\n");

  const prompt = `
    Based on the following sales call transcript, generate a 3-question multiple choice quiz to test the salesperson's understanding of what went wrong or right.
    Focus on objection handling and active listening.

    Transcript:
    ${conversationText}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswerIndex: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
            explanation: { type: Type.STRING, description: "Why this is the correct answer." }
          },
          required: ["id", "question", "options", "correctAnswerIndex", "explanation"]
        }
      }
    }
  });

  const jsonText = response.text;
  return JSON.parse(jsonText || "[]") as QuizQuestion[];
};

export const chatWithCoach = async (
  transcript: TranscriptItem[],
  history: { role: string, parts: { text: string }[] }[],
  message: string
): Promise<string> => {
  const ai = getAI();
  
  const systemInstruction = `
    You are a world-class Sales Coach. You have access to a transcript of a sales call the user just completed.
    Your goal is to help them improve. Be specific, quote the transcript if needed, and be encouraging but direct.
    
    TRANSCRIPT:
    ${transcript.map(t => `${t.role.toUpperCase()}: ${t.text}`).join('\n')}
  `;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: { systemInstruction }
  });

  const result = await chat.sendMessage({ message });
  return result.text || "I couldn't process that.";
};

export const chatWithAssistant = async (
  history: ChatMessage[],
  message: string
): Promise<string> => {
  const ai = getAI();
  
  const systemInstruction = `
    You are the "Crevancy AI Assistant". You are a helpful, intelligent assistant integrated into the Crevancy Sales Training platform.
    
    Your Capabilities:
    1. Answer questions about sales techniques (cold calling, objection handling, closing).
    2. Explain how to use the app (Creating agents, reviewing history, analyzing calls).
    3. Provide general motivation and tips for a Sales Development Representative (SDR).
    
    Tone: Professional, encouraging, and concise.
    Do not hallucinate app features that don't exist (like sending real emails).
    This app is a *simulation* tool.
  `;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: { systemInstruction }
  });

  // In a real scenario we would pass full history, but for stateless request:
  const result = await chat.sendMessage({ message });
  return result.text || "I'm offline right now.";
};