import express from 'express';
import { MongoController } from '../controllers/mongo.controller.ts';

const router = express.Router();
router.post('/', MongoController.insert);
router.get('/', MongoController.list);

export default router;
