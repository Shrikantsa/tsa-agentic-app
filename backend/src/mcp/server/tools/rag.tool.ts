import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { ragService } from '../../../rag/rag.service.ts';

export function registerRagTools(mcpServer: McpServer) {
  console.log('Registering RAG Tools...');

  mcpServer.registerTool(
    'searchKnowledgeBase',
    {
      title: 'Search the knowledge base',
      description: 'Retrieve relevant document chunks from the local RAG knowledge base',
      inputSchema: {
        query: z.string(),
        topK: z.number().int().min(1).max(10).optional(),
      },
      outputSchema: {
        results: z.any(),
      },
    },
    async ({ query, topK = 4 }) => {
      const results = await ragService.search(query, topK);

      return {
        content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
        structuredContent: { results },
      };
    }
  );
}
