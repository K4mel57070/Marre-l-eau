import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";
import { integrations } from "./catalog";

interface Env {
  CHATGPT_MCP_TOKEN?: string;
  CLAUDE_MCP_TOKEN?: string;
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

function createServer() {
  const server = new McpServer({
    name: "marre-l-eau",
    version: "2.0.0"
  });

  server.registerTool(
    "system_status",
    {
      description: "Retourne l'état du hub MCP et distingue les outils réellement actifs des intégrations simplement cataloguées.",
      inputSchema: {}
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          service: "Marre-l-eau MCP Hub",
          version: "2.0.0",
          status: "online",
          active_integrations: [],
          catalogued_integrations: integrations.length,
          note: "Aucun agent tiers n'est déclaré connecté tant que son raccordement et son test ne sont pas terminés."
        }, null, 2)
      }]
    })
  );

  server.registerTool(
    "list_integrations",
    {
      description: "Liste les agents sélectionnés, leur rôle, leur statut réel de préparation, leurs coûts et leurs permissions.",
      inputSchema: {
        status: z.enum(["all", "ready-to-connect", "requires-host", "requires-approval"]).optional()
      }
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
      inputSchema: { id: z.string().min(2).max(64) }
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

  return server;
}

const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({
        service: "marre-l-eau",
        status: "online",
        mcp_endpoint: "/mcp",
        authentication: "required",
        version: "2.0.0"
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
      return json({ error: "Authentication is not configured. Set separate CHATGPT_MCP_TOKEN and CLAUDE_MCP_TOKEN Worker secrets." }, 503);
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

    return mcpHandler(request, env, {} as ExecutionContext);
  }
};
