import type { Request, Response } from 'express';
import { GEMINI } from '../services/gemini.service.ts';
import { MCPClient } from '../mcp/client/mcp-client.service.ts';

export class ChatController {
  static async chat(req: Request, res: Response) {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    try {
      const mcp = await MCPClient.init();
      const response = await GEMINI.generateResponseWithTools(message, mcp.client);
      return res.json({ reply: response });
    } catch (error) {
      console.error('Chat error:', error);
      return res.status(500).json({ error: 'Failed to get a response from the AI.' });
    }
  }
}
