# Assistant MCP Pilot Lab

This repository is a **secure integration plan**, not an executable installer.

## Goal
Prepare a small, vetted set of external MCP tools that can extend a compatible host with:
- browser automation,
- controlled web-page retrieval,
- isolated workspace file access,
- up-to-date technical documentation.

## Current state
- GitHub connector: connected to this repository.
- MCP servers: **not installed, not running, and not connected to this ChatGPT conversation**.
- No secrets, tokens, personal files, or browser profiles are stored here.
- No remote endpoint is exposed.

The GitHub connector lets ChatGPT work with repository contents. It does not execute arbitrary GitHub code, start MCP servers, or register new tools in ChatGPT.

## Approved pilot shortlist

See [PILOTS.md](PILOTS.md) for the scope and rationale.

1. Microsoft Playwright MCP — browser automation, only in a disposable browser profile.
2. Official MCP Fetch server — retrieve public web pages; must block private/internal network destinations.
3. Filesystem MCP — read-only access to one dedicated, non-sensitive workspace folder.
4. Context7 — documentation lookup, only after verifying the upstream repository and exact release.

Git operations are already provided by the connected GitHub integration, so a second Git MCP server is not included. Memory, shell, unrestricted filesystem, and generic command-execution servers are intentionally excluded.

## Security-first rollout
1. Review upstream source, maintainers, license, dependencies, release and permissions.
2. Pin exact reviewed versions or immutable image digests. Never use `@latest` in production.
3. Run each server in a sandbox or disposable container with minimal permissions.
4. Keep filesystem access read-only and limited to a dedicated folder.
5. Allow outbound network access only to required destinations.
6. Use authenticated HTTPS for remote MCP; short-lived, narrowly scoped credentials only.
7. Require explicit approval for writes, uploads, publishing, deletion, or account changes.
8. Re-review tool descriptions and permissions after every update.

## No secrets in Git
Never commit API keys, OAuth tokens, passwords, cookies, private keys, .env files, or personal documents. Use the host's secret manager / credential store.

## Next technical requirement
To make these pilots callable by ChatGPT, a compatible MCP host must run them and expose a secure remote MCP endpoint that ChatGPT can connect to. This repository alone cannot create that connection. Do not deploy anything until the host, authentication, network restrictions, and exact versions have been reviewed.
