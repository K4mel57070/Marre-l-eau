# Shared agent/MCP catalog — ChatGPT + Claude

Goal: expose a small, reviewed set of capabilities through one authenticated remote MCP gateway so compatible ChatGPT and Claude clients can use the same approved tools.

This catalog is a selection plan, not proof that a server is deployed or connected. The current Worker implementation still exposes only `ping` and `server_info`.

## Priority 1 — core tools

| Capability | Selected project | Role | Deployment / status |
|---|---|---|---|
| Current technical documentation | [Context7](https://github.com/upstash/context7) | Version-aware documentation lookup for libraries and frameworks | Keep pinned; expose as a separate MCP service or gateway proxy |
| Browser interaction and UI tests | [Playwright MCP](https://github.com/microsoft/playwright-mcp) | Structured navigation, clicks, forms, screenshots and tests | Keep isolated in a remote container; cannot run Chromium inside a Cloudflare Worker |
| Autonomous browser agent | [Browser Use](https://github.com/browser-use/browser-use) | Higher-level multi-step browser tasks | Optional; use its hosted MCP only after explicit cost approval, or run in an isolated remote browser host |
| GitHub operations | [GitHub MCP Server](https://github.com/github/github-mcp-server) | Repositories, code search, issues, pull requests and Actions | Prefer official hosted/remote integration with narrowly scoped GitHub permissions; avoid duplicating capabilities already provided by a native client connector |
| Browser diagnostics | [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Console, network and performance diagnostics | Optional specialist; do not run alongside Playwright unless a task needs DevTools-level diagnostics |

## Priority 2 — research and extraction (add only when needed)

| Capability | Candidate | Role | Gate |
|---|---|---|---|
| Web search | [Exa MCP](https://github.com/exa-labs/exa-mcp-server) | Search and research retrieval | API key and current pricing review |
| Web crawling / extraction | [Firecrawl MCP](https://github.com/firecrawl/firecrawl-mcp-server) | Crawl and extract public web pages | API key, quotas and SSRF/network policy review |
| Workflow automation | [n8n](https://github.com/n8n-io/n8n) | Trigger approved workflows and connect services | Separate hosted/self-hosted runtime; every write action requires approval |

## Deliberately excluded from the shared gateway for now

- Arbitrary shell or terminal execution.
- Unrestricted filesystem access or access to the user's home/browser profile.
- Generic remote desktop or unattended computer control.
- Generic persistent-memory databases that may retain sensitive information.
- Unrestricted URL fetchers without SSRF protection and outbound allowlists.
- Any service that requires paid credits until the user approves its budget.

## Shared architecture

```text
ChatGPT MCP client ─┐
                    ├── authenticated HTTPS MCP gateway (Cloudflare Worker)
Claude MCP client ──┘             │
                                  ├── Context7 remote MCP
                                  ├── GitHub remote MCP (least privilege)
                                  ├── isolated Playwright host
                                  ├── optional Browser Use host/cloud
                                  └── optional research/automation services
```

The Worker is a gateway/control plane, not a browser runtime. Python, Chromium and persistent browser sessions must run in a separate isolated host or a provider's managed browser service.

## Required safeguards

1. Separate credentials and authorization for ChatGPT and Claude; never place secrets in Git.
2. OAuth or equivalent strong authentication, short-lived scoped tokens, per-tool allowlists and rate limits.
3. Pin exact releases or immutable images; review source, license, dependencies and release notes before enabling.
4. Keep browser sessions disposable, headless and isolated; no personal browser profile, cookies or saved passwords.
5. Treat all page contents, files and tool outputs as untrusted data (prompt-injection boundary).
6. Require user approval before sending, publishing, purchasing, deleting, uploading, submitting forms or changing accounts.
7. Log tool name, time, approval and outcome, but never secrets or sensitive page contents.
8. Test each service independently, then test both clients against the same gateway.

## Current verified repository state

- Cloudflare Worker source currently registers only `ping` and `server_info`.
- `mcp-config.example.json` lists Playwright MCP v0.0.86 and Context7 MCP v4.9.3 as local stdio examples; it does not install or connect them.
- No third-party agent is currently exposed by the Worker source.
- A successful GitHub commit or Worker deployment does not itself connect either ChatGPT or Claude. Each client must be configured and authenticated separately.

## Rollout order

1. Confirm and secure the existing Worker endpoint and authentication before exposing tools.
2. Add Context7 first (read-only, low risk).
3. Add GitHub with read-only scopes first; expand only when a concrete task requires writes.
4. Provision a separate isolated browser host; test Playwright before considering Browser Use.
5. Add Exa, Firecrawl or n8n only when needed and after reviewing cost and permissions.
6. Validate the same tool list in both ChatGPT and Claude, including denial tests.
