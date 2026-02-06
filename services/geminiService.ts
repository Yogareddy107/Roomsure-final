
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

// Ensure process.env.API_KEY is used directly when initializing as per strict guidelines
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set');
  }
  return new GoogleGenAI({ apiKey });
};

export const geminiService = {
  /**
   * Complex Reasoning Chatbot (Pro)
   */
  async getChatbotResponse(message: string, context?: string) {
    const ai = getAI();
    
    let systemInstruction = 'You are RoomSure Assistant, an expert in PG and Hostel accommodations. Help users find stays, understand amenities, and compare prices. Be polite and helpful.';
    
    if (context) {
      systemInstruction += `\n\nCURRENT CONTEXT: The user is currently viewing a specific property. Use these details to answer their questions: ${context}. If dimensions or specific details aren't explicitly provided, you can give professional estimates or advise the user to contact the property manager via the booking button, but try to be as informative as possible based on the description.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: message,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    
    return response.text;
  },

  /**
   * AI Smart Search - Parses natural language into filter parameters
   */
  async parseSmartSearch(query: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Parse this search query into structured filters: "${query}".
      Return JSON with fields: city, area, type (PG, Hostel, Co-living), gender (Male, Female, Unisex), maxPrice (number), sharing (Single, Shared).
      Use 'Any' if not specified.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            city: { type: Type.STRING },
            area: { type: Type.STRING },
            type: { type: Type.STRING },
            gender: { type: Type.STRING },
            maxPrice: { type: Type.NUMBER },
            sharing: { type: Type.STRING }
          }
        }
      }
    });
    try {
      return JSON.parse(response.text);
    } catch (e) {
      return null;
    }
  },

  /**
   * AI Review Moderation & Highlights
   */
  async analyzeReviews(reviews: string[]) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze these user reviews and provide a short summary of top highlights and flags for abusive content.
      Reviews: ${reviews.join(' | ')}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
            sentimentScore: { type: Type.NUMBER }
          }
        }
      }
    });
    try {
      return JSON.parse(response.text);
    } catch (e) {
      return null;
    }
  },

  /**
   * AI Fraud Detection Logic
   */
  async detectFraud(userData: string, history: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this user profile and behavior history for suspicious patterns (fake bookings, same IP/email patterns, spam visits). 
      Profile: ${userData}
      History: ${history}
      Return a risk score (0-100) and an array of suspicious flags.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: { type: Type.NUMBER },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    try {
      return JSON.parse(response.text);
    } catch (e) {
      return { riskScore: 0, flags: [] };
    }
  },

  /**
   * Generate a structured tour script for a property
   */
  async generateTourScript(listingDetails: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a narrated virtual tour script for this property: ${listingDetails}. 
      The script should be divided into exactly 4 parts:
      1. Welcome & Intro
      2. Room Features & Comfort
      3. Amenities & Facilities
      4. Community & Closing
      
      Return the script as a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    try {
      return JSON.parse(response.text);
    } catch (e) {
      return ["Welcome to your future home.", "This space is designed for comfort.", "Enjoy all modern amenities.", "Book your visit today!"];
    }
  },

  /**
   * Convert text to speech using Gemini TTS
   */
  async textToSpeech(text: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say warmly and professionally: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data returned");
    return base64Audio;
  },

  /**
   * Search Grounding (Flash)
   */
  async searchStaysWithGrounding(query: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for high-rated PGs and Hostels in ${query}. Provide a list with approximate prices and highlights.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return {
      text: response.text,
      links: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  },

  /**
   * Maps Grounding
   */
  async findNearbyPlaces(query: string, location?: { lat: number, lng: number }) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find popular hostels or PGs in ${query}.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: location ? {
          retrievalConfig: {
            latLng: {
              latitude: location.lat,
              longitude: location.lng
            }
          }
        } : undefined
      },
    });
    return {
      text: response.text,
      links: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  },

  /**
   * Image Generation (Nano Banana Pro)
   */
  async generateRoomImage(prompt: string, size: '1K' | '2K' | '4K' = '1K') {
    // CRITICAL: A new GoogleGenAI instance must be created right before making an API call for models requiring key selection.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: size
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    throw new Error('No image generated');
  },

  /**
   * Image Editing (Flash Image)
   */
  async editRoomImage(base64Image: string, prompt: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
          { text: prompt },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    return null;
  },

  /**
   * Video Generation (Veo)
   */
  async generatePropertyVideo(prompt: string, aspectRatio: '16:9' | '9:16' = '16:9', imageBase64?: string) {
    // CRITICAL: A new GoogleGenAI instance must be created right before making an API call for models requiring key selection.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const payload: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    };

    if (imageBase64) {
      payload.image = {
        imageBytes: imageBase64.split(',')[1],
        mimeType: 'image/png'
      };
    }

    let operation = await ai.models.generateVideos(payload);
    
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
};
