import { randomUUID } from 'node:crypto';
import { MongoService } from '../mongo/mongo.service.ts';

export interface RagDocument {
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface RagChunk {
  id: string;
  text: string;
  metadata: Record<string, unknown>;
  score: number | null;
  embedding?: number[];
}

type EmbeddingProvider = (texts: string[]) => Promise<number[][]>;

function simpleEmbedding(text: string): number[] {
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const vector = new Array(32).fill(0);

  if (!tokens.length) return vector;

  tokens.forEach((token) => {
    const index = Math.abs(token.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % vector.length;
    vector[index] += 1;
  });

  const magnitude = Math.max(...vector);
  return vector.map((value) => (magnitude ? value / magnitude : 0));
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length) return 0;

  const sharedLength = Math.min(a.length, b.length);
  let dot = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let index = 0; index < sharedLength; index += 1) {
    dot += a[index] * b[index];
    magnitudeA += a[index] * a[index];
    magnitudeB += b[index] * b[index];
  }

  if (!magnitudeA || !magnitudeB) return 0;
  return dot / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

export class RagService {
  private readonly chunks: RagChunk[] = [];
  private readonly embeddingProvider: EmbeddingProvider;

  constructor(embeddingProvider?: EmbeddingProvider) {
    this.embeddingProvider = embeddingProvider ?? this.defaultEmbeddingProvider.bind(this);
  }

  private async defaultEmbeddingProvider(texts: string[]): Promise<number[][]> {
    try {
      const { GEMINI } = await import('../services/gemini.service.ts');
      return await GEMINI.generateEmbeddings(texts);
    } catch (error) {
      console.warn('Falling back to lightweight embeddings for RAG.', error);
      return texts.map((text) => simpleEmbedding(text));
    }
  }

  async ingestDocuments(documents: RagDocument[]) {
    const texts: string[] = [];
    const preparedChunks: RagChunk[] = [];

    documents.forEach((document, documentIndex) => {
      const chunkTexts = this.chunkText(document.content);

      chunkTexts.forEach((chunkText, chunkIndex) => {
        texts.push(chunkText);
        preparedChunks.push({
          id: randomUUID(),
          text: chunkText,
          metadata: {
            title: document.title,
            ...(document.metadata ?? {}),
            docIndex: documentIndex,
            chunkIndex,
          },
          score: null,
        });
      });
    });

    const embeddings = await this.embeddingProvider(texts);

    preparedChunks.forEach((chunk, index) => {
      chunk.embedding = embeddings[index] ?? [];
      this.chunks.push(chunk);
    });

    await Promise.all(
      documents.map((document) =>
        MongoService.insertDocument({
          title: document.title,
          content: document.content,
          category: String(document.metadata?.category ?? 'rag'),
        }).catch((error) => {
          console.warn('Mongo persistence for RAG document failed.', error);
        })
      )
    );

    return preparedChunks;
  }

  async search(query: string, topK = 4): Promise<RagChunk[]> {
    if (!this.chunks.length) {
      return [];
    }

    const [queryEmbedding] = await this.embeddingProvider([query]);
    const scoredChunks = this.chunks
      .map((chunk) => ({
        ...chunk,
        score: cosineSimilarity(queryEmbedding ?? [], chunk.embedding ?? []),
      }))
      .sort((left, right) => (right.score ?? 0) - (left.score ?? 0));

    return scoredChunks.slice(0, topK);
  }

  async seedDefaultDocuments() {
    if (this.chunks.length) {
      return this.chunks;
    }

    return this.ingestDocuments([
      {
        title: 'Support Policy',
        content:
          'Customers can request a refund within 30 days of purchase. Shipping is free for orders above $75 and usually takes 2 to 5 business days.',
        metadata: { category: 'policy' },
      },
      {
        title: 'Product Overview',
        content:
          'The TSA Agentic application helps teams coordinate tasks with a chat interface and MCP tools for weather and knowledge-base access.',
        metadata: { category: 'product' },
      },
    ]);
  }

  private chunkText(text: string): string[] {
    const chunkSize = 400;
    const overlap = 80;
    const chunks: string[] = [];

    for (let index = 0; index < text.length; index += chunkSize - overlap) {
      chunks.push(text.slice(index, index + chunkSize));
    }

    return chunks.filter(Boolean);
  }
}

export const ragService = new RagService();
