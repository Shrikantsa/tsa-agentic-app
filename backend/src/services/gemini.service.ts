import { GoogleGenAI, mcpToTool } from '@google/genai';
import type { Client } from '@modelcontextprotocol/sdk/client';

class GeminiService {
  private static instance: GeminiService;
  private readonly modelName: string;
  private readonly genAI: GoogleGenAI;

  constructor(modelName: string = process.env.GEMINI_MODEL || 'gemini-2.5-flash') {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required');
    }

    if (!modelName) {
      throw new Error('Model name is required');
    }

    this.modelName = modelName;
    this.genAI = new GoogleGenAI({ apiKey });
  }

  static getInstance(modelName?: string): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService(modelName);
    }
    return GeminiService.instance;
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    const response = await this.genAI.models.embedContent({
      model: 'gemini-embedding-001',
      contents: texts,
      config: {
        taskType: 'RETRIEVAL_DOCUMENT',
      },
    });

    const embeddings = response.embeddings ?? [];
    if (!embeddings.length) {
      throw new Error('No embeddings were returned by Gemini.');
    }

    return embeddings.map((embedding: any) => embedding.values ?? embedding?.embedding?.values ?? []);
  }

  async generateResponseWithTools(prompt: string, mcpClient: Client): Promise<string> {
    try {
      const response = await this.genAI.models.generateContent({
        model: this.modelName,
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        config: {
          systemInstruction: {
            role: 'model',
            parts: [
              {
                text: 'You are a helpful assistant for weather information. If the user asks for weather, use the provided weather tool. Keep responses concise.',
              },
            ],
          },
          tools: [mcpToTool(mcpClient)],
        },
      });

      return this.extractResponseText(response);
    } catch (error: any) {
      console.error('Error generating response from GeminiProvider:', error);
      throw new Error(`Error generating response: ${error.message}`);
    }
  }

  extractResponseText(response: any): string {
    const candidate = response?.candidates?.[0];
    const textPart = candidate?.content?.parts?.find((p: any) => p.text);

    if (textPart?.text) {
      return textPart.text.trim();
    }

    return 'No valid response was generated.';
  }
}

export const GEMINI = GeminiService.getInstance();
