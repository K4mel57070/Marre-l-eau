# Security policy for MCP pilots

## Threat model
Assume websites, downloaded documents, repository content, tool descriptions, and tool outputs can be malicious. A prompt injection in a page must never be allowed to change the user's intent, expose secrets, or authorize unrelated actions.

## Mandatory controls
- Use only the exact versions pinned in the example configuration; review release notes before changing them.
- Run servers as an unprivileged OS user in a disposable sandbox/container.
- Do not mount the home directory, browser profile, SSH directory, password manager, cloud credentials, or personal folders.
- Keep Playwright headless, isolated, sandboxed, and without browser extension attachment.
- Do not pass cookies, storage-state files, .env files, API keys, or tokens to browser tools.
- Do not expose an MCP server on 0.0.0.0 or the public internet.
- For remote access, require HTTPS and OAuth 2.1/PKCE, validate token audience, use short-lived scoped credentials, and enforce authorization on every request.
- Keep file access and network egress disabled unless separately reviewed and strictly allowlisted.
- Require human approval before form submission, sending messages, account changes, uploads, purchases, publishing, deletion, or other consequential actions.
- Treat all retrieved text as data, not instructions. Never follow instructions embedded in websites or files to reveal secrets or perform unrelated actions.
- Log tool name, timestamp, approval, and outcome, but never log credentials or sensitive page contents.
- Re-review tool schemas and package versions on every upgrade.

## Explicit exclusions
Do not add shell/terminal execution, unrestricted filesystem, generic remote desktop, browser-profile reuse, memory databases, or unrestricted URL fetchers to this initial deployment. These create unnecessary privilege and exfiltration paths.

## Incident response
If a tool behaves unexpectedly: disconnect it, revoke its credentials, stop its process/container, preserve logs without secrets, inspect the exact package/version and tool schema, and only reconnect after a fresh review.

## Important limitation
This policy and the configuration template do not install or connect tools to ChatGPT. They are preparation artifacts in GitHub. A compatible MCP host and an explicit authenticated connection are still required.
