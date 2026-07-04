import express from 'express';
import { ChatController } from '../controllers/chat.controller.ts';

const router = express.Router();
router.post('/', ChatController.chat);

export default router;
