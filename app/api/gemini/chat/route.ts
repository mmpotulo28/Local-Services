import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { message, history } = await req.json();

    const formattedHistory = history.map((msg: any) => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    const systemInstruction = `You are a professional, highly efficient AI assistant for a premium B2B2C Service Marketplace. 
Your role is to help users understand the platform, FICA verification requirements, service dependencies, and pricing.
Keep your responses concise, clear, and focused on utility. Use professional language without unnecessary jargon.
You can use Google Search to answer factual queries about local services or regulations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        ...formattedHistory,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        temperature: 0.2,
      }
    });

    return NextResponse.json({ text: response.text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    
    // Check for rate limit error
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
       return NextResponse.json({ error: 'API quota exceeded. Please check your billing details or try again later.' }, { status: 429 });
    }

    return NextResponse.json({ error: 'Failed to process request. Please try again.' }, { status: 500 });
  }
}
