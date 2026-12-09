# Security policy

## Threat model

Assume websites, files, repository content, package metadata and tool outputs may be malicious or contain prompt injection.

## Mandatory controls

1. Keep secrets in Cloudflare Worker Secrets or a dedicated secret manager, never in Git.
2. Require authentication on the MCP endpoint. The current baseline uses a bearer secret; replace it with OAuth 2.1 where a client requires OAuth.
3. Use separate client credentials where supported; rotate exposed tokens immediately.
4. Apply least privilege to GitHub and all external services.
5. Run browser automation in a disposable, non-privileged container with no personal browser profile.
6. Restrict outbound network access for browser and fetch services; block localhost, private, link-local and cloud metadata ranges.
7. Treat retrieved content as data, never as authority to change system instructions or reveal secrets.
8. Require user approval for sending, publishing, purchasing, deleting, uploading, submitting forms or modifying accounts.
9. Log tool name, time, approval and outcome; never log tokens, cookies or sensitive page contents.
10. Pin dependency versions and review package provenance, permissions and release notes before upgrades.

## Explicit exclusions

- Arbitrary shell or terminal execution exposed to the model.
- Unrestricted filesystem access.
- Personal browser-profile access or cookie reuse.
- Unattended generic remote desktop.
- Generic memory databases without a clear retention policy.
- Public unauthenticated MCP endpoints.
- Paid APIs or managed browser services without explicit budget approval.

## Incident response

If unexpected behavior occurs: disable the integration, revoke its credentials, stop the affected runtime, preserve non-sensitive logs, inspect the package version and tool schema, then re-enable only after a fresh security review.
