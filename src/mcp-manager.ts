import { DurableObject } from "cloudflare:workers";
import { Lifecycle } from "agents/lifecycle";
import { MCPClientManager } from "agents/mcp/client";

const CONTEXT7_ID = "context7";
const CONTEXT7_URL = "https://mcp.context7.com/mcp";

export class MCPManager extends DurableObject {
  readonly mcp = new MCPClientManager("marre-l-eau", "2.1.0");
  readonly lifecycle = Lifecycle.install(this).use(this.mcp);

  async ensureContext7(): Promise<void> {
    await this.lifecycle.start();
    await this.mcp.waitForConnections({ timeout: 10_000 });

    const registered = this.mcp.listServers().some((server) => server.id === CONTEXT7_ID);
    if (!registered) {
      await this.mcp.registerServer(CONTEXT7_ID, {
        name: "Context7",
        url: CONTEXT7_URL,
        transport: { type: "streamable-http" }
      });
    }

    const current = this.mcp.mcpConnections[CONTEXT7_ID];
    if (!current || current.connectionState !== "connected") {
      const connection = await this.mcp.connectToServer(CONTEXT7_ID);
      if (connection.state === "failed") {
        throw new Error(connection.error ?? "Context7 connection failed");
      }
      if (connection.state === "authenticating") {
        throw new Error("Context7 unexpectedly requires authentication");
      }
    }

    const discovered = await this.mcp.discoverIfConnected(CONTEXT7_ID, { timeoutMs: 15_000 });
    if (!discovered.success) {
      throw new Error(discovered.error ?? "Context7 tool discovery failed");
    }
  }

  async resolveLibrary(libraryName: string, query: string): Promise<unknown> {
    await this.ensureContext7();
    return this.mcp.callTool({
      serverId: CONTEXT7_ID,
      name: "resolve-library-id",
      arguments: { libraryName, query }
    });
  }

  async queryDocs(libraryId: string, query: string): Promise<unknown> {
    await this.ensureContext7();
    return this.mcp.callTool({
      serverId: CONTEXT7_ID,
      name: "query-docs",
      arguments: { libraryId, query }
    });
  }
}
