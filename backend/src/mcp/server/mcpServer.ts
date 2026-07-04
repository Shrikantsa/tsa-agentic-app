import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerWeatherTools } from './tools/weather.tool.ts';

export function createMcpServer() {
  console.log('Creating MCP Server Instance...');

  const server = new McpServer({
    name: 'tsa-agentic-app',
    version: '1.0.0',
  });

  registerWeatherTools(server);
  return server;
}
