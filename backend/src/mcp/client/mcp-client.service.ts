import { Client } from '@modelcontextprotocol/sdk/client';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

class MCPClientService {
  private static instance: MCPClientService;
  client: Client;
  private initialised = false;

  constructor() {
    this.client = new Client({
      name: 'tsa-mcp-client',
      version: '1.0.0',
    });
  }

  static getInstance(): MCPClientService {
    if (!MCPClientService.instance) {
      MCPClientService.instance = new MCPClientService();
    }
    return MCPClientService.instance;
  }

  async init(): Promise<MCPClientService> {
    if (this.initialised) return this;

    const url = `${process.env.SERVER}:${process.env.PORT}/mcp`;
    const transport = new StreamableHTTPClientTransport(new URL(url));

    await this.client.connect(transport);
    this.initialised = true;
    return this;
  }
}

export const MCPClient = MCPClientService.getInstance();
