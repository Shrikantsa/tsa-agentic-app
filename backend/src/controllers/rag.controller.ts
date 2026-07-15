import type { Request, Response } from 'express';
import { ragService } from '../rag/rag.service.ts';

export class RagController {
  static async search(req: Request, res: Response) {
    const { query, topK = 4 } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'A query string is required.' });
    }

    try {
      const results = await ragService.search(query, Number(topK));
      return res.json({ results });
    } catch (error) {
      console.error('RAG search error:', error);
      return res.status(500).json({ error: 'Failed to search the knowledge base.' });
    }
  }
}
