import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerWeatherTools } from './tools/weather.tool.ts';
import { registerRagTools } from './tools/rag.tool.ts';
import { registerPayPalTools } from './tools/paypal.tool.ts';

export function createMcpServer() {
  console.log('Creating MCP Server Instance...');

  const server = new McpServer({
    name: 'tsa-agentic-app',
    version: '1.0.0',
  });

  registerWeatherTools(server);
  registerRagTools(server);
  registerPayPalTools(server);
  return server;
}
