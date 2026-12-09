export type IntegrationStatus = "ready-to-connect" | "requires-host" | "requires-approval";

export const integrations = [
  {
    id: "context7",
    name: "Context7",
    purpose: "Documentation technique officielle et à jour pour les bibliothèques et frameworks.",
    status: "ready-to-connect",
    upstream: "https://mcp.context7.com/mcp",
    cost: "Vérifier les conditions et limites du service avant activation.",
    permissions: "Lecture seule."
  },
  {
    id: "github",
    name: "GitHub MCP",
    purpose: "Recherche et lecture de dépôts, issues, pull requests et code; écritures seulement si autorisées.",
    status: "ready-to-connect",
    upstream: "https://api.githubcopilot.com/mcp/",
    cost: "Dépend du compte et des conditions GitHub.",
    permissions: "Commencer en lecture seule; scopes minimaux."
  },
  {
    id: "playwright",
    name: "Microsoft Playwright MCP",
    purpose: "Navigation web structurée, interactions, captures et tests d'interfaces.",
    status: "requires-host",
    upstream: "https://github.com/microsoft/playwright-mcp",
    cost: "Logiciel libre; nécessite un hôte navigateur isolé.",
    permissions: "Profil navigateur jetable; aucune session personnelle."
  },
  {
    id: "browser-use",
    name: "Browser Use",
    purpose: "Agent de navigateur pour des tâches web multi-étapes.",
    status: "requires-approval",
    upstream: "https://github.com/browser-use/browser-use",
    cost: "La bibliothèque est libre; le navigateur hébergé, les modèles et certaines API peuvent être payants.",
    permissions: "Hôte isolé, domaines autorisés, validation humaine des actions sensibles."
  },
  {
    id: "chrome-devtools",
    name: "Chrome DevTools MCP",
    purpose: "Diagnostic console, réseau et performances d'une application web.",
    status: "requires-host",
    upstream: "https://github.com/ChromeDevTools/chrome-devtools-mcp",
    cost: "Logiciel libre; nécessite un navigateur de test isolé.",
    permissions: "Environnement de test sans compte personnel."
  },
  {
    id: "exa",
    name: "Exa",
    purpose: "Recherche web et collecte de sources pour les tâches de recherche.",
    status: "requires-approval",
    upstream: "https://github.com/exa-labs/exa-mcp-server",
    cost: "Clé API et conditions tarifaires à vérifier.",
    permissions: "Recherche en lecture seule."
  },
  {
    id: "firecrawl",
    name: "Firecrawl",
    purpose: "Exploration et extraction de pages web publiques.",
    status: "requires-approval",
    upstream: "https://github.com/firecrawl/firecrawl-mcp-server",
    cost: "Clé API, quotas et tarification à vérifier.",
    permissions: "Accès réseau limité; protections SSRF indispensables."
  },
  {
    id: "n8n",
    name: "n8n",
    purpose: "Automatisation de workflows entre services.",
    status: "requires-host",
    upstream: "https://github.com/n8n-io/n8n",
    cost: "Auto-hébergement possible; hébergement et services tiers peuvent coûter.",
    permissions: "Validation obligatoire avant tout envoi, publication, achat ou suppression."
  }
] as const;
