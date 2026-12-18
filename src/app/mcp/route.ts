import { NextResponse } from 'next/server';
import { listTools, callTool, MCPError, mcpRateLimit } from '@/lib/mcp';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function jsonRpcResponse(id: unknown, result: unknown) {
  return { jsonrpc: '2.0', id, result };
}

function jsonRpcError(id: unknown, code: number, message: string, data?: unknown) {
  const err: { code: number; message: string; data?: unknown } = { code, message };
  if (data !== undefined) err.data = data;
  return { jsonrpc: '2.0', id, error: err };
}

async function handleRequest(body: unknown, ip: string): Promise<unknown> {
  const limit = mcpRateLimit(ip);
  if (!limit.allowed) {
    return jsonRpcError(null, -32000, 'Too many requests. Try again later.');
  }

  const req = body as { jsonrpc?: string; id?: unknown; method?: string; params?: unknown };
  if (!req || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    return jsonRpcError(req?.id, -32600, 'Invalid Request');
  }

  const { method, id, params } = req;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: { tools: {} },
        serverInfo: { name: 'rahulkumarpahwa-portfolio', version: '1.0.0' },
      },
    };
  }

  if (method === 'initialized') {
    return { jsonrpc: '2.0' };
  }

  if (method === 'tools/list') {
    return jsonRpcResponse(id, { tools: listTools() });
  }

  if (method === 'tools/call') {
    const p = params as { name?: string; arguments?: unknown } | undefined;
    if (!p || typeof p.name !== 'string') {
      return jsonRpcError(id, -32602, 'Invalid params: tool name required');
    }
    try {
      const result = await callTool(p.name, p.arguments ?? {});
      return jsonRpcResponse(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
    } catch (err) {
      if (err instanceof MCPError) {
        return jsonRpcError(id, err.code, err.message, err.data);
      }
      return jsonRpcError(id, -32603, 'Internal error');
    }
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const accept = req.headers.get('accept') ?? '';
  const isSSE = accept.includes('text/event-stream');

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    const res = jsonRpcError(null, -32700, 'Parse error');
    return NextResponse.json(res, { status: 400 });
  }

  const result = await handleRequest(body, ip);

  // Notifications (no id) return 202 with empty body per streamable HTTP
  const reqBody = body as { id?: unknown };
  if (reqBody.id === undefined) {
    return new NextResponse(null, { status: 202 });
  }

  if (isSSE) {
    const payload = `data: ${JSON.stringify(result)}\n\n`;
    return new NextResponse(payload, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  }

  return NextResponse.json(result);
}

export async function GET() {
  return new NextResponse('MCP endpoint. Use POST with JSON-RPC.', { status: 200 });
}
