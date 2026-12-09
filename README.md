# Marre-l-eau — Shared MCP Hub

A security-first MCP entry point intended to make a curated set of tools available to compatible clients such as ChatGPT and Claude.

**Important:** this repository is the source code and integration plan. A GitHub commit is not an installation. The current Worker exposes three read-only catalog/status tools. Third-party integrations are not connected yet.

## Design goals

- One documented project for ChatGPT and Claude.
- Separate credentials and client authorization.
- Read-only integrations first.
- Browser automation on a separate isolated runtime (never inside a Cloudflare Worker).
- Human approval before consequential actions.
- No secrets, browser profiles, personal files or shell access in the gateway.
- No paid services without explicit approval.

## Current implementation

The Worker exposes an authenticated Streamable HTTP MCP endpoint at `/mcp` and public health metadata at `/health`.

MCP tools currently implemented:
- `system_status` — reports what is actually active.
- `list_integrations` — lists the reviewed integration catalogue and their current readiness.
- `integration_details` — returns the requirements and safety boundary for one integration.

These are catalog/status tools, not the third-party agents themselves.

## Selected integrations

See [INTEGRATIONS.md](INTEGRATIONS.md). Initial order:
1. Context7 — documentation retrieval.
2. GitHub MCP — repository work, start read-only.
3. Playwright — browser interaction in an isolated host.
4. Browser Use — higher-level autonomous browser tasks, only after cost and permissions are approved.
5. Chrome DevTools — optional specialist for browser diagnostics.
6. Exa / Firecrawl — optional research services; verify current pricing and network protections.
7. n8n — optional workflow automation, approval gates required.

Avoid running overlapping browser agents by default. Playwright and Browser Use solve related but different problems.

## Architecture

```text
ChatGPT MCP client ─┐
                    ├── authenticated MCP endpoint (Cloudflare Worker)
Claude MCP client ──┘             │
                                  ├── status/catalog tools (implemented)
                                  ├── Context7 (next connector)
                                  ├── GitHub MCP (next connector)
                                  └── isolated browser host (later stage)
```

Cloudflare Workers are the lightweight gateway/control plane. They do not host Chromium or a persistent Python browser process. Browser automation requires a separate container or managed browser service.

## Deploy

Prerequisites: Node.js 20+, npm, a Cloudflare account, and Wrangler access.

1. Install dependencies: `npm install`
2. Configure the Worker secret:
   `npx wrangler secret put MCP_ACCESS_TOKEN`
   Use a randomly generated secret of at least 32 characters. Never put it in Git or a normal `vars` block.
3. Test locally: `npm run dev`
4. Deploy: `npm run deploy`
5. Verify `https://YOUR-WORKER.workers.dev/health`.
6. Connect the MCP URL `https://YOUR-WORKER.workers.dev/mcp` to each client using the supported bearer-token/authentication method. Do not paste the secret into a public issue, commit or chat.

If the client requires OAuth and does not accept a bearer token, do not disable authentication. Add a proper OAuth 2.1 authorization layer before connecting it.

## Security rules

- Keep the repository free of secrets and personal data.
- Rotate the MCP token if it is exposed.
- Do not add arbitrary shell execution or unrestricted filesystem tools.
- Do not attach a personal browser profile, cookies, password store or home directory.
- Treat all page text, repository content and tool output as untrusted data.
- Require explicit confirmation before sending messages, submitting forms, publishing, purchasing, deleting, uploading or changing accounts.
- Pin reviewed dependency versions; review updates before deployment.
- Do not enable a paid API or hosted browser until the owner approves its budget.

## Verification

A deployment is considered ready only after:
- health endpoint returns the expected service/version;
- unauthenticated MCP requests are rejected;
- authenticated MCP Inspector lists exactly the three catalog/status tools;
- each tool returns the expected response;
- both ChatGPT and Claude independently connect and invoke a harmless read-only tool.

No integration should be labelled active before its own end-to-end test passes.
