# Déploiement automatique

Le dépôt contient deux workflows GitHub Actions :
- `CI` vérifie l'installation et le typage TypeScript à chaque push.
- `Deploy to Cloudflare Workers` vérifie le projet, configure le secret Claude et déploie le Worker. Il s'ignore automatiquement tant que les identifiants Cloudflare ne sont pas configurés.

## Configuration unique à faire

Dans GitHub, ouvre le dépôt puis :
**Settings → Secrets and variables → Actions**.

### 1. Ajouter deux Repository secrets

Créer ces deux secrets dans **New repository secret** :

- `CLOUDFLARE_API_TOKEN` : jeton API Cloudflare avec les permissions minimales **Account → Workers Scripts → Edit** et **Account → Workers KV Storage → Edit** si une base KV est ajoutée plus tard.
- `CLAUDE_MCP_TOKEN` : chaîne aléatoire secrète d'au moins 32 caractères. Utilise un gestionnaire de mots de passe pour la générer et la conserver.

Ne jamais mettre ces valeurs dans le code, dans un ticket ou dans une conversation.

### 2. Ajouter une Repository variable

Dans l'onglet **Variables**, créer :

- Nom : `CLOUDFLARE_ACCOUNT_ID`
- Valeur : l'identifiant du compte Cloudflare (Account ID), disponible dans le tableau de bord Cloudflare.

### 3. Déclencher le déploiement

Après avoir enregistré les deux secrets et la variable :
- ouvrir **Actions → Deploy to Cloudflare Workers** ;
- cliquer sur **Run workflow** si le workflow n'a pas déjà démarré ;
- attendre le statut vert.

À chaque nouvelle modification pertinente de `main`, le déploiement se fera ensuite automatiquement.

## Adresse MCP

- Santé : `https://marre-l-eau.mehdi-gueddoum.workers.dev/health`
- MCP : `https://marre-l-eau.mehdi-gueddoum.workers.dev/mcp`

## État fonctionnel

- Le hub expose les outils de diagnostic/catalogue.
- Context7 est implémenté via un Durable Object persistant et expose `context7_resolve_library` et `context7_query_docs`. Il ne sera déclaré actif qu'après déploiement et test réel.
- Claude peut utiliser une clé API Bearer dans son connecteur personnalisé.
- ChatGPT nécessite une authentification OAuth compatible et un accès à la fonction MCP personnalisée de ton offre. Le code OAuth n'est pas encore installé.
- GitHub MCP, Playwright, Browser Use, Chrome DevTools, Exa, Firecrawl et n8n ne sont pas encore raccordés.

## Limites et sécurité

- Le Worker sert de passerelle et ne fait pas tourner Chromium.
- Les navigateurs autonomes nécessitent un hôte isolé séparé.
- Commencer par des outils en lecture seule.
- Exiger une validation humaine avant tout envoi, publication, achat, suppression, soumission ou modification sensible.
- Ne jamais utiliser le profil personnel du navigateur, ses cookies ou ses mots de passe.
- Aucun service payant n'est activé sans accord.
