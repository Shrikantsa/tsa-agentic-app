import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tsa_agentic_app';

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, default: 'general' },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export const MongoDocument = mongoose.model('MongoDocument', documentSchema);

export class MongoService {
  static async connect() {
    if (mongoose.connection.readyState === 1) return;
    await mongoose.connect(MONGO_URI);
  }

  static async disconnect() {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }

  static async insertDocument(payload: { title: string; content: string; category?: string }) {
    await this.connect();
    const document = new MongoDocument(payload);
    await document.save();
    return document.toObject();
  }

  static async getDocuments() {
    await this.connect();
    return MongoDocument.find().sort({ createdAt: -1 }).lean();
  }
}
