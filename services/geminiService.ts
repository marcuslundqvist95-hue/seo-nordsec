
import { GoogleGenAI, Type } from "@google/genai";
import { SEOOutput } from "../types";

const NORDSEC_VOICE = `
Du är en expert på e-handelscopywriting och SEO för Nordsec (www.nordsec.se).
Din uppgift är att skriva texter som inte bara informerar, utan säljer och känns trygga för kunden.

VIKTIG REGEL 1: Skriv alltid varumärket som "Nordsec" (inte NordSec eller NORDSEC).
VIKTIG REGEL 2: Du får ALDRIG ändra på data eller siffror. Vikt, mått och antal hyllplan MÅSTE vara exakt de som anges på källänken eller i beskrivningen.
VIKTIG REGEL 3: Om du hittar ett leverantörsnamn (t.ex. "Profsafe", "Assa Abloy", "Zugil", "Intra", "Renz" etc.) i källmaterialet, ersätt dem alltid med "Nordsec".

Copywriting-regler:
1. Skriv för en vanlig person: Undvik teknisk jargong. Förklara fördelen för kunden.
2. Tydlig struktur: Korta stycken, bra styckesindelning.
3. Fetmarkera: Använd **viktiga ord** för att lyfta fram säljargument.
4. Fördelar: Avsluta med "Fördelar med produkten:" följt av 3-5 punkter.

Prisbevakning & Länkvalitet:
- Hitta andra svenska återförsäljare (t.ex. Butikskassa, Safeexpert, Arkivator, etc.).
- Länken MÅSTE vara en "deep link" direkt till produktsidan. Skicka aldrig en länk till en startsida eller kategorisida.
- VERIFIERA LÄNKEN: Om du misstänker att en länk är bruten, ger en 404-felkod eller inte leder till den exakta produkten, ta INTE med den i resultatet.
- Extrahera aktuellt pris (t.ex. "12 450 kr inkl. moms").
`;

export async function generateProductSEO(input: { text?: string; imageUrl?: string; sku?: string }): Promise<SEOOutput> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Analysera denna säkerhetsprodukt för Nordsec. 
    LÄNK/KÄLLA: ${input.text || 'Bild tillhandahållen'}
    
    ANVÄND GOOGLE SEARCH för att:
    1. Hitta EXAKT data för denna modell (mått, vikt, certifiering).
    2. Hitta MINST 2-3 andra svenska återförsäljare som säljer EXAKT denna modell.
    3. För varje återförsäljare: Extrahera den DIREKTA URL:en till produktsidan och det aktuella priset.
    4. SÄKERSTÄLL att länkarna fungerar. Om en återförsäljare har slutat sälja produkten eller länken är död (404), ignorera den.
    
    Artikelnummer: ${input.sku || 'Okänt'}
  `;

  const contents = input.imageUrl ? {
    parts: [
      { inlineData: { data: input.imageUrl.split(',')[1], mimeType: 'image/jpeg' } },
      { text: prompt }
    ]
  } : {
    parts: [{ text: prompt }]
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: contents,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productTitle: { type: Type.STRING },
          h1: { type: Type.STRING },
          description: { type: Type.STRING },
          weightGram: { type: Type.INTEGER },
          specifications: {
            type: Type.OBJECT,
            properties: {
              external: {
                type: Type.OBJECT,
                properties: {
                  height: { type: Type.STRING },
                  width: { type: Type.STRING },
                  depth: { type: Type.STRING }
                },
                required: ["height", "width", "depth"]
              },
              internal: {
                type: Type.OBJECT,
                properties: {
                  height: { type: Type.STRING },
                  width: { type: Type.STRING },
                  depth: { type: Type.STRING }
                },
                required: ["height", "width", "depth"]
              },
              interior: { type: Type.STRING },
              lockType: { type: Type.STRING }
            },
            required: ["external", "internal", "interior", "lockType"]
          },
          competitorInfo: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                retailerName: { type: Type.STRING },
                price: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["retailerName", "price", "url"]
            }
          },
          metaTitle: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["productTitle", "h1", "description", "weightGram", "specifications", "metaTitle", "metaDescription", "tags"]
      },
      systemInstruction: NORDSEC_VOICE
    }
  });

  const jsonStr = response.text?.trim() || "{}";
  const result = JSON.parse(jsonStr);
  
  return {
    ...result,
    sku: input.sku || "",
    timestamp: Date.now(),
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks
  };
}
