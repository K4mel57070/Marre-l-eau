# Marre-l-eau — Shared MCP Hub

A security-first MCP entry point intended to make a curated set of tools available to compatible clients such as ChatGPT and Claude.

**Deployment status:** the Worker is deployed, and Claude has successfully called both Context7 tools: `context7_resolve_library` and `context7_query_docs`. This confirms the live MCP connection for Context7. The public `/health` route and unauthenticated rejection have not been independently checked from this environment.

## Design goals

- One documented project for ChatGPT and Claude.
- Independent credentials for each client so either can be revoked without affecting the other.
- Read-only integrations first.
- Browser automation on a separate isolated runtime (never inside a Cloudflare Worker).
- Human approval before consequential actions.
- No secrets, browser profiles, personal files or shell access in the gateway.
- No paid services without explicit approval.

## Current implementation

The Worker exposes an authenticated Streamable HTTP MCP endpoint at `/mcp` and public health metadata at `/health`.

MCP tools currently implemented:
- `system_status` — reports verified and pending integrations.
- `list_integrations` — lists the reviewed integration catalogue and readiness.
- `integration_details` — returns integration requirements and safety boundaries.
- `context7_resolve_library` — resolves a library to its Context7 identifier.
- `context7_query_docs` — retrieves current technical documentation through Context7.

Context7 is active through a persistent Durable Object MCP client. Claude successfully resolved React to `/reactjs/react.dev` and retrieved the official `useState` documentation.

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
Claude remote MCP connector ──┐
                               ├── authenticated MCP endpoint (Cloudflare Worker)
ChatGPT MCP connector ─────────┘             │
                                             ├── status/catalog tools
                                             ├── Context7 MCP client (Durable Object)
                                             ├── GitHub MCP (next connector)
                                             └── isolated browser host (later stage)
```

Cloudflare Workers are the lightweight gateway/control plane. They do not host Chromium or a persistent Python browser process. Browser automation requires a separate container or managed browser service.

## Deploy

GitHub Actions now performs the TypeScript check and can deploy to Cloudflare after the one-time credentials are added. Follow [DEPLOYMENT.md](DEPLOYMENT.md).

The first usable client target is Claude: its custom connector accepts a Bearer API key. ChatGPT custom MCP connections require a supported ChatGPT plan and OAuth-compatible authentication; this repository does not yet include the OAuth layer.

## Security rules

- Keep the repository free of secrets and personal data.
- Rotate a client token independently if it is exposed.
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
- authenticated MCP Inspector lists the three status/catalog tools and both Context7 tools;
- each tool returns the expected response;
- Claude connects with its API key and invokes a harmless read-only tool; ChatGPT is verified only after OAuth is implemented and the account supports custom MCP.

No integration should be labelled active before its own end-to-end test passes.
