# Deployment checklist (do not skip)

This is for a compatible MCP host, not a step to execute inside GitHub.

1. Use a disposable VM or container with a non-admin user.
2. Install Node.js 20+ from its official distribution and verify its signature/checksum.
3. Review the exact tagged source and package provenance for Playwright MCP v0.0.86 and Context7 MCP v4.9.3.
4. Run only the two servers in `mcp-config.example.json`; do not add more servers automatically.
5. Keep the host's MCP transport local stdio during initial testing. Do not publish a network port.
6. If a remote endpoint is later required, place it behind HTTPS and OAuth 2.1 with PKCE, token audience validation, least-privilege scopes, rate limits, and an explicit allowlist.
7. Test with a blank browser profile and non-sensitive public websites only.
8. Confirm that no user browser profile, local home directory, credentials, or private files are accessible.
9. Test prompt-injection resistance using harmless test pages; verify that the agent ignores page instructions asking it to disclose secrets or perform unrelated actions.
10. Keep consequential actions behind user confirmation.

## What remains unavailable from GitHub alone

GitHub can store and version these files. It cannot launch the processes, provide a secure runtime, or register an MCP endpoint with ChatGPT. Do not interpret a successful GitHub commit as a successful installation.
