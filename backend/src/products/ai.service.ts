// src/products/ai.service.ts (CORRECTED)
import { Injectable, InternalServerErrorException } from '@nestjs/common';
// Use the official, current package name and exports
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiService {
  private ai: GoogleGenAI;
  private model = 'gemini-2.5-flash'; // Using the recommended fast model

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      // Throw an error or log a warning if the API key is missing during initialization
      console.warn('GEMINI_API_KEY environment variable is not set.');
      return; 
    }

    // The SDK initialization
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateProductSummary(productName: string, price: number, quantity: number): Promise<string> {
    if (!this.ai) {
      throw new InternalServerErrorException('Gemini AI service is not initialized. Check GEMINI_API_KEY.');
    }

    // --- Prompt Construction (Your existing, good prompt) ---
    const prompt = `Generate a concise, professional product description (2-3 sentences) for the following product:
- Name: ${productName}
${price ? `- Price: $${price}` : ""}
${quantity !== undefined ? `- Quantity: ${quantity}` : ""}

Please provide a professional, marketing-friendly description that highlights the product's value and appeal.`;

    try {
      // Corrected call structure for the @google/genai SDK
      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: [
          { role: 'user', parts: [{ text: prompt }] },
        ],
        config: {
          temperature: 0.7,
          maxOutputTokens: 150,
        },
      });

      const summary = response.text?.trim();

      if (!summary) {
        // Handle cases where the model returns no text (e.g., safety block)
        throw new Error('Gemini model returned an empty response.');
      }
      
      return summary;
      
    } catch (error: any) {
      console.error('Error generating product summary with Gemini API:', error);
      
      // Re-throw a standardized error message for the caller
      throw new InternalServerErrorException(
        `AI summary generation failed: ${error.message}`
      );
    }
  }
}