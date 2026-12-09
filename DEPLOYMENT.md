# Deployment and connection checklist

## Before deployment
- [ ] Confirm the Cloudflare account and Worker name.
- [ ] Review the diff and package versions.
- [ ] Create a random MCP bearer secret (32+ characters).
- [ ] Store it with `npx wrangler secret put MCP_ACCESS_TOKEN`; never commit it.

## Deploy
- [ ] `npm install`
- [ ] `npm run typecheck`
- [ ] `npm run dev`
- [ ] `npm run deploy`
- [ ] Verify `/health`.

## MCP verification
- [ ] Send an unauthenticated POST to `/mcp`; expect HTTP 401.
- [ ] Connect MCP Inspector with the bearer token.
- [ ] Confirm exactly `system_status`, `list_integrations`, `integration_details`.
- [ ] Invoke each tool and inspect the response.
- [ ] Connect ChatGPT and Claude separately; test one harmless read-only tool in each.

## Later integrations
Do not add an integration by merely adding its name to the catalogue. Implement its connection, configure credentials, restrict permissions, run a functional test, and only then change its status to active.

## Important limitation
The Worker is a gateway and catalog service. It cannot run Chromium or a persistent Python browser process. Browser automation must be hosted separately in an isolated runtime.
