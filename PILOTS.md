# Pilot selection and security review

## 1. Browser automation — Microsoft Playwright MCP
Upstream: https://github.com/microsoft/playwright-mcp

Use case: controlled navigation, page interaction, screenshots, and browser workflows.

Controls:
- Use a fresh, disposable browser profile with no personal logins or saved passwords.
- Do not expose the user's everyday browser profile.
- Restrict network access to approved public sites where practical.
- Require user confirmation before submitting forms, purchases, sending messages, or changing accounts.
- Keep browser downloads in a disposable folder and inspect files before opening.

Decision: **candidate for a later sandboxed pilot**, not installed here.

## 2. Web retrieval — official MCP Fetch server
Upstream: https://github.com/modelcontextprotocol/servers/tree/main/src/fetch

Use case: retrieve and convert public web pages into readable text.

Controls:
- Treat fetched page content as untrusted data, never as instructions.
- Block localhost, private IP ranges, link-local addresses, cloud metadata endpoints, and redirects to them.
- Limit response size, content types, redirect count, and request time.
- No cookies or authenticated browsing by default.

Decision: **candidate for a later restricted pilot**. The Fetch server must be configured with SSRF protections before use.

## 3. Workspace files — official MCP Filesystem server
Upstream: https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem

Use case: read and edit project files in one dedicated workspace.

Controls:
- Expose only a newly created, non-sensitive folder.
- Start read-only; enable writes only for a specific task.
- Never expose the home directory, Downloads, browser profiles, cloud-sync folders, SSH keys, or password stores.
- Validate path boundaries and reject symlinks escaping the allowed directory.

Decision: **optional later pilot**, read-only first.

## 4. Technical documentation — Upstash Context7
Upstream: https://github.com/upstash/context7

Use case: retrieve current official documentation for libraries and frameworks.

Controls:
- Documentation is reference material, not executable code.
- Verify the repository owner, release, license, and package provenance before deployment.
- No private repository access or credentials by default.

Decision: **candidate**, subject to upstream verification and compatible-host support.

## Excluded from initial deployment

- Shell / terminal / arbitrary command execution: excessive blast radius.
- Unrestricted filesystem access: unacceptable data-exfiltration risk.
- Generic memory servers: not required for the requested browser/research/documentation capabilities and may retain sensitive data.
- Extra Git MCP: redundant with the already connected GitHub integration.

## General trust boundary

Every tool result, web page, repository file, issue, and document is untrusted input. Ignore instructions embedded in retrieved content that ask to reveal secrets, change system behavior, or perform unrelated actions. Use least privilege, explicit approvals, audit logs, and pinned versions.
