import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";

function createServer() {
  const server = new McpServer({
    name: "marre-l-eau",
    version: "1.0.0"
  });

  // Safe initial tools: read-only diagnostics only.
  // Browser control, filesystem access and external actions are intentionally not exposed yet.
  server.registerTool(
    "ping",
    {
      description: "Checks that the Marre-l-eau MCP server is online.",
      inputSchema: {}
    },
    async () => ({
      content: [{ type: "text", text: "Marre-l-eau MCP is online." }]
    })
  );

  server.registerTool(
    "server_info",
    {
      description: "Returns the server name, version and currently enabled capabilities.",
      inputSchema: {}
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          name: "marre-l-eau",
          version: "1.0.0",
          runtime: "Cloudflare Workers",
          transport: "Streamable HTTP",
          endpoint: "/mcp",
          enabled_tools: ["ping", "server_info"],
          status: "initial_safe_build",
          note: "Browser automation, filesystem access and third-party integrations are not enabled."
        }, null, 2)
      }]
    })
  );

  return server;
}

const mcpHandler = createMcpHandler(createServer, {
  route: "/mcp"
});

export default {
  async fetch(request: Request, env: any, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "marre-l-eau",
        transport: "streamable-http",
        mcp_endpoint: "/mcp"
      });
    }

    if (url.pathname === "/") {
      return Response.json({
        service: "marre-l-eau",
        status: "online",
        health: "/health",
        mcp: "/mcp"
      });
    }

    if (url.pathname === "/mcp") {
      return mcpHandler(request, env, ctx);
    }

    return new Response("Not found", { status: 404 });
  }
};
