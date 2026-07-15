import express from 'express';
import { RagController } from '../controllers/rag.controller.ts';

const router = express.Router();
router.post('/search', RagController.search);

export default router;
