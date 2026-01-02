"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const genai_1 = require("@google/genai");
let AiService = class AiService {
    constructor() {
        this.model = 'gemini-2.5-flash';
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.warn('GEMINI_API_KEY environment variable is not set.');
            return;
        }
        this.ai = new genai_1.GoogleGenAI({ apiKey });
    }
    async generateProductSummary(productName, price, quantity) {
        if (!this.ai) {
            throw new common_1.InternalServerErrorException('Gemini AI service is not initialized. Check GEMINI_API_KEY.');
        }
        const prompt = `Generate a concise, professional product description (2-3 sentences) for the following product:
- Name: ${productName}
${price ? `- Price: $${price}` : ""}
${quantity !== undefined ? `- Quantity: ${quantity}` : ""}

Please provide a professional, marketing-friendly description that highlights the product's value and appeal.`;
        try {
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
                throw new Error('Gemini model returned an empty response.');
            }
            return summary;
        }
        catch (error) {
            console.error('Error generating product summary with Gemini API:', error);
            throw new common_1.InternalServerErrorException(`AI summary generation failed: ${error.message}`);
        }
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AiService);
//# sourceMappingURL=ai.service.js.map