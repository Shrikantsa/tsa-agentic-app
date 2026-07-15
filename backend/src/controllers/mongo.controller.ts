import type { Request, Response } from 'express';
import { MongoService } from '../mongo/mongo.service.ts';

export class MongoController {
  static async insert(req: Request, res: Response) {
    try {
      const document = await MongoService.insertDocument(req.body);
      return res.status(201).json(document);
    } catch (error) {
      console.error('Mongo insert error:', error);
      return res.status(500).json({ error: 'Failed to insert document into MongoDB.' });
    }
  }

  static async list(req: Request, res: Response) {
    try {
      const documents = await MongoService.getDocuments();
      return res.json(documents);
    } catch (error) {
      console.error('Mongo list error:', error);
      return res.status(500).json({ error: 'Failed to fetch documents from MongoDB.' });
    }
  }
}
