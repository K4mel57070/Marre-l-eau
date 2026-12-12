# Integration roadmap

Status definitions:
- **Active**: connected and verified end to end in Claude.
- **Ready to connect**: upstream MCP endpoint exists; connection/auth still needs to be configured and tested.
- **Requires host**: needs an isolated runtime beyond a Cloudflare Worker.
- **Requires approval**: cost, credentials or broader permissions must be reviewed first.

| Integration | Role | Status | Official project / endpoint |
|---|---|---|---|
| Context7 | Current technical documentation | Active | https://github.com/upstash/context7 — https://mcp.context7.com/mcp |
| GitHub MCP | Repository and development operations | Ready to connect | https://github.com/github/github-mcp-server — https://api.githubcopilot.com/mcp/ |
| Playwright MCP | Browser automation and UI testing | Requires host | https://github.com/microsoft/playwright-mcp |
| Browser Use | Autonomous multi-step browser tasks | Requires approval | https://github.com/browser-use/browser-use |
| Chrome DevTools MCP | Console, network and performance diagnostics | Requires host | https://github.com/ChromeDevTools/chrome-devtools-mcp |
| Exa | Search and research | Requires approval | https://github.com/exa-labs/exa-mcp-server |
| Firecrawl | Crawling and extraction | Requires approval | https://github.com/firecrawl/firecrawl-mcp-server |
| n8n | Workflow automation | Requires host | https://github.com/n8n-io/n8n |

## Connection order

### Phase 1 — documentation and code
- Context7 is connected to Claude and verified read-only.
- Connect GitHub MCP with the narrowest repository permissions possible.
- Avoid duplicate GitHub tools if a client already has an equivalent native integration.

### Phase 2 — browser
- Provision a disposable container or managed browser host.
- Deploy Playwright MCP with a fresh browser profile, headless mode and restricted egress.
- Test only on public, non-sensitive websites.
- Add Browser Use only if its agentic task planning adds value beyond Playwright; check hosted-browser and model costs first.

### Phase 3 — research and automation
- Add Exa or Firecrawl only after reviewing pricing, quotas, outbound network restrictions and SSRF protections.
- Add n8n only with per-workflow permissions and approval gates for write actions.

## Browser security

- Never reuse a user's everyday browser profile.
- Never pass cookies, saved passwords, session storage, API keys or personal documents to a browser agent.
- Domain allowlists are not a complete sandbox; isolate the process/container and restrict network egress at infrastructure level.
- Require explicit confirmation for form submissions, purchases, publishing, messages and account changes.
