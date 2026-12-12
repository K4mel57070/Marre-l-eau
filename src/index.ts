import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";
import { integrations } from "./catalog";
export { MCPManager } from "./mcp-manager";

interface Env {
  CHATGPT_MCP_TOKEN?: string;
  CLAUDE_MCP_TOKEN?: string;
  MCP_MANAGER: DurableObjectNamespace;
  APP_ENV?: string;
}

function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

async function equalSecret(received: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(received)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected))
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

async function callManager(env: Env, path: string, payload: Record<string, unknown>): Promise<unknown> {
  const id = env.MCP_MANAGER.idFromName("shared");
  const stub = env.MCP_MANAGER.get(id);
  const response = await stub.fetch(new Request(`https://mcp-manager.internal${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }));
  const data = await response.json() as { result?: unknown; error?: string };
  if (!response.ok) throw new Error(data.error ?? `MCP manager failed with HTTP ${response.status}`);
  return data.result;
}

function createServer(env: Env) {
  const server = new McpServer({
    name: "marre-l-eau",
    version: "2.1.0"
  });

  server.registerTool(
    "system_status",
    {
      description: "Retourne l'état du hub MCP et distingue les outils réellement actifs des intégrations simplement cataloguées.",
      annotations: { readOnlyHint: true }
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          service: "Marre-l-eau MCP Hub",
          version: "2.1.0",
          status: "online",
          active_integrations: ["context7"],
          implemented_integrations: ["context7"],
          catalogued_integrations: integrations.length,
          note: "Context7 a réussi un test de bout en bout depuis Claude : résolution d’une bibliothèque et récupération de documentation."
        }, null, 2)
      }]
    })
  );

  server.registerTool(
    "list_integrations",
    {
      description: "Liste les agents sélectionnés, leur rôle, leur statut réel de préparation, leurs coûts et leurs permissions.",
      inputSchema: {
        status: z.enum(["all", "active", "ready-to-connect", "requires-host", "requires-approval"]).optional()
      },
      annotations: { readOnlyHint: true }
    },
    async ({ status }) => {
      const selected = status && status !== "all"
        ? integrations.filter((item) => item.status === status)
        : integrations;
      return {
        content: [{ type: "text", text: JSON.stringify(selected, null, 2) }]
      };
    }
  );

  server.registerTool(
    "integration_details",
    {
      description: "Donne les détails d'une intégration et les précautions à prendre avant son activation.",
      inputSchema: { id: z.string().min(2).max(64) },
      annotations: { readOnlyHint: true }
    },
    async ({ id }) => {
      const item = integrations.find((entry) => entry.id === id);
      if (!item) {
        return {
          isError: true,
          content: [{ type: "text", text: "Intégration inconnue. Utilise list_integrations pour voir les identifiants disponibles." }]
        };
      }
      return { content: [{ type: "text", text: JSON.stringify(item, null, 2) }] };
    }
  );

  server.registerTool(
    "context7_resolve_library",
    {
      description: "Trouve l'identifiant Context7 exact d'une bibliothèque afin de consulter sa documentation à jour. Lecture seule.",
      inputSchema: {
        libraryName: z.string().min(1).max(200),
        query: z.string().min(1).max(1000)
      },
      annotations: { readOnlyHint: true, openWorldHint: true }
    },
    async ({ libraryName, query }) => {
      const result = await callManager(env, "/resolve", { libraryName, query });
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.registerTool(
    "context7_query_docs",
    {
      description: "Interroge Context7 pour obtenir des extraits de documentation technique officielle et récente. Lecture seule.",
      inputSchema: {
        libraryId: z.string().min(1).max(300),
        query: z.string().min(1).max(2000)
      },
      annotations: { readOnlyHint: true, openWorldHint: true }
    },
    async ({ libraryId, query }) => {
      const result = await callManager(env, "/query", { libraryId, query });
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    }
  );

  return server;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({
        service: "marre-l-eau",
        status: "online",
        mcp_endpoint: "/mcp",
        authentication: "required",
        version: "2.1.0",
        integrations: { context7: "active-e2e-verified" }
      });
    }

    if (url.pathname !== "/mcp") return json({ error: "Not found" }, 404);
    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST" }
      });
    }

    const allowedTokens = [env.CHATGPT_MCP_TOKEN, env.CLAUDE_MCP_TOKEN]
      .filter((token): token is string => typeof token === "string" && token.length >= 32);

    if (allowedTokens.length === 0) {
      return json({ error: "Authentication is not configured. Set the CLAUDE_MCP_TOKEN Worker secret (and ChatGPT OAuth will be configured separately)." }, 503);
    }

    const authorization = request.headers.get("Authorization") ?? "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    let authorized = false;
    if (match) {
      const checks = await Promise.all(allowedTokens.map((token) => equalSecret(match[1], token)));
      authorized = checks.some(Boolean);
    }

    if (!authorized) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: {
          "Content-Type": "application/json",
          "WWW-Authenticate": 'Bearer realm="Marre-l-eau MCP"'
        }
      });
    }

    const mcpHandler = createMcpHandler(() => createServer(env), { route: "/mcp" });
    return mcpHandler(request, env, ctx);
  }
};
