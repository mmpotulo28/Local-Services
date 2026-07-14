import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { db, doc, getDoc, setDoc } from "@/lib/firebase";
import { dummyServices } from "@/lib/data";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { serviceId } = await req.json();
    
    if (!serviceId) {
      return NextResponse.json({ error: 'Service ID is required' }, { status: 400 });
    }

    const service = dummyServices.find(s => s.id === serviceId);
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    if (service.reviews.length === 0) {
      return NextResponse.json({ summary: "No reviews available to summarize yet." });
    }

    const reviewsText = service.reviews.map(r => `Rating: ${r.rating}/5 - ${r.comment}`).join('\n');
    const reviewsHash = service.reviews.length;

    const summaryRef = doc(db, 'ai_summaries', serviceId);
    
    try {
      const summaryDoc = await getDoc(summaryRef);
      if (summaryDoc.exists()) {
        const data = summaryDoc.data();
        if (data.reviewsCount === reviewsHash && data.summary) {
          return NextResponse.json({ summary: data.summary });
        }
      }
    } catch (firebaseError) {
      console.warn("Firebase error reading cache:", firebaseError);
      // We can continue to generate if reading cache fails, just might not be able to save
    }

    const prompt = `Summarize the following customer reviews for a service provider into a single, concise paragraph (max 3-4 sentences). Highlight the key positive points and any notable recurring issues or constructive feedback. Make it helpful for a user trying to decide whether to hire them.\n\nReviews:\n${reviewsText}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const summary = response.text;

    if (summary) {
      try {
        await setDoc(summaryRef, {
          summary,
          reviewsCount: reviewsHash,
          updatedAt: new Date().toISOString()
        });
      } catch (firebaseError) {
        console.warn("Firebase error writing cache:", firebaseError);
      }
    }

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Error generating summary:', error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
