# Déploiement automatique

Le dépôt contient maintenant deux workflows GitHub Actions :
- `CI` vérifie l'installation et le typage TypeScript à chaque push.
- `Deploy to Cloudflare Workers` vérifie le projet, configure les deux secrets MCP et déploie le Worker. Il reste automatiquement ignoré tant que les identifiants Cloudflare ne sont pas configurés.

## Configuration unique à faire

Dans GitHub, ouvre le dépôt puis :
**Settings → Secrets and variables → Actions**.

### 1. Ajouter trois Repository secrets

Créer ces trois secrets dans **New repository secret** :

- `CLOUDFLARE_API_TOKEN` : un jeton API Cloudflare avec la permission minimale **Account → Workers Scripts → Edit** pour le compte concerné.
- `CHATGPT_MCP_TOKEN` : une chaîne aléatoire secrète d'au moins 32 caractères.
- `CLAUDE_MCP_TOKEN` : une autre chaîne aléatoire, différente de la première, d'au moins 32 caractères.

Ne jamais mettre ces valeurs dans le code, dans un ticket ou dans une conversation. Utiliser un gestionnaire de mots de passe pour générer et conserver les deux tokens MCP.

### 2. Ajouter une Repository variable

Dans l'onglet **Variables**, créer :

- Nom : `CLOUDFLARE_ACCOUNT_ID`
- Valeur : l'identifiant du compte Cloudflare (Account ID), disponible dans le tableau de bord Cloudflare.

### 3. Déclencher le déploiement

Après avoir enregistré les quatre valeurs :
- ouvrir **Actions → Deploy to Cloudflare Workers** ;
- cliquer sur **Run workflow** si le workflow n'a pas déjà démarré ;
- attendre le statut vert.

À chaque nouvelle modification pertinente de `main`, le déploiement se fera ensuite automatiquement.

## Adresse MCP

- Santé : `https://marre-l-eau.mehdi-gueddoum.workers.dev/health`
- MCP : `https://marre-l-eau.mehdi-gueddoum.workers.dev/mcp`

## État fonctionnel actuel

Le serveur expose actuellement trois outils de diagnostic/catalogue en lecture seule :
- `system_status`
- `list_integrations`
- `integration_details`

Le déploiement ne raccorde pas encore automatiquement les serveurs tiers. Context7, GitHub MCP et les navigateurs nécessitent chacun une intégration et un test propres. Les pilotes navigateur devront tourner sur un hôte isolé distinct du Worker.

## Sécurité

- Ne jamais désactiver l'authentification pour contourner une erreur.
- Ne pas réutiliser le même token pour ChatGPT et Claude.
- Commencer par des outils en lecture seule.
- Exiger une validation humaine avant tout envoi, publication, achat, suppression ou modification sensible.
- Ne jamais utiliser le profil personnel du navigateur, ses cookies ou ses mots de passe.
