import express from 'express';
import cors from 'cors';
import chatRoutes from './routes/chat.route.ts';
import weatherRoutes from './routes/weather.route.ts';
import ragRoutes from './routes/rag.route.ts';
import mongoRoutes from './routes/mongo.route.ts';
import mcpRoutes from './routes/mcp-server.route.ts';
import { ragService } from './rag/rag.service.ts';

const app = express();

app.use(express.json());
app.use(cors());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'tsa-agentic-app-backend' });
});

app.use('/api/chat', chatRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/rag', ragRoutes);
app.use('/api/mongo', mongoRoutes);
app.use('/mcp', mcpRoutes);

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  void ragService.seedDefaultDocuments().then(() => {
    console.log('RAG knowledge base seeded.');
  }).catch((error) => {
    console.warn('RAG seeding failed.', error);
  });
  console.log(`Server running on http://localhost:${PORT}`);
});
