import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpServer } from '../mcp/server/mcpServer.ts';
import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';

const mcpServer = createMcpServer();
const USE_SESSIONS = true;
const sessionTransports: Record<string, StreamableHTTPServerTransport> = {};

export class McpServerController {
  private static getSessionTransport(sessionId?: string) {
    if (!USE_SESSIONS) return null;
    return sessionId ? sessionTransports[sessionId] : null;
  }

  private static createTransport() {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: USE_SESSIONS ? () => randomUUID() : undefined,
      enableJsonResponse: true,
      onsessioninitialized: (sessionId) => {
        if (USE_SESSIONS) {
          sessionTransports[sessionId] = transport;
        }
      },
    });

    if (USE_SESSIONS) {
      transport.onclose = () => {
        if (transport.sessionId) delete sessionTransports[transport.sessionId];
      };
    }

    return transport;
  }

  static async handlePost(req: Request, res: Response) {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    let transport = McpServerController.getSessionTransport(sessionId);

    if (USE_SESSIONS) {
      if (!transport && isInitializeRequest(req.body)) {
        console.log('Initializing new MCP session...');
        transport = McpServerController.createTransport();
        await mcpServer.connect(transport);
      }

      if (!transport) {
        return res.status(400).json({
          jsonrpc: '2.0',
          error: { code: -32000, message: 'Bad Request: No valid session ID provided' },
          id: null,
        });
      }
    } else {
      transport = McpServerController.createTransport();
      await mcpServer.connect(transport);
    }

    await transport.handleRequest(req, res, req.body);
  }

  static async handleGet(req: Request, res: Response) {
    if (!USE_SESSIONS) {
      return res.status(400).send('GET not supported in stateless mode');
    }

    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    const transport = McpServerController.getSessionTransport(sessionId);

    if (!transport) {
      return res.status(400).send('Invalid or missing session ID');
    }

    await transport.handleRequest(req, res);
  }

  static async handleDelete(req: Request, res: Response) {
    if (!USE_SESSIONS) {
      return res.status(400).send('Stateless mode active. No session to delete.');
    }

    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    const transport = McpServerController.getSessionTransport(sessionId);

    if (!transport) {
      return res.status(400).send('Invalid or missing session ID');
    }

    await transport.handleRequest(req, res);
  }
}
