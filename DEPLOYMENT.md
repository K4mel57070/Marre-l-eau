# Deployment and connection checklist

## Before deployment
- [ ] Confirm the Cloudflare account and Worker name.
- [ ] Review the diff and package versions.
- [ ] Generate two different random secrets, each 32+ characters.
- [ ] Store them using `npx wrangler secret put CHATGPT_MCP_TOKEN` and `npx wrangler secret put CLAUDE_MCP_TOKEN`.
- [ ] Never commit either secret.

## Deploy
- [ ] `npm install`
- [ ] `npm run typecheck`
- [ ] `npm run dev`
- [ ] `npm run deploy`
- [ ] Verify `/health`.

## MCP verification
- [ ] Send an unauthenticated POST to `/mcp`; expect HTTP 401.
- [ ] Connect MCP Inspector with a test bearer token.
- [ ] Confirm exactly `system_status`, `list_integrations`, `integration_details`.
- [ ] Invoke each tool and inspect the response.
- [ ] Connect ChatGPT with its own token and Claude with its own token; test one harmless read-only tool in each.

## Later integrations
Do not add an integration by merely adding its name to the catalogue. Implement its connection, configure credentials, restrict permissions, run a functional test, and only then change its status to active.

## Important limitation
The Worker is a gateway and catalog service. It cannot run Chromium or a persistent Python browser process. Browser automation must be hosted separately in an isolated runtime.
