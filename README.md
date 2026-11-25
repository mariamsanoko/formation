# MS I.A & No-Code

Site de présentation, blog et catalogue de formations autour de l’intelligence artificielle, du no-code et de l’automatisation. Le projet utilise Astro, Tailwind CSS et l’adaptateur Cloudflare Workers. Supabase est prévu pour l’authentification et Stripe pour le paiement.

Site : [www.mariamsanoko.fr](https://www.mariamsanoko.fr)

## Prérequis

- Une version de Node.js correspondant à la plage définie dans `package.json` (`engines`).
- npm.

## Installation et développement local

```bash
npm ci
npm run dev
```

Astro démarre le serveur de développement, généralement disponible sur [http://localhost:4321](http://localhost:4321).

Commandes utiles :

```bash
npm run build          # Générer le site et le Worker
npm run preview        # Prévisualiser le build Astro
npm run check:astro    # Vérifier les fichiers Astro et TypeScript
npm run check:eslint   # Lancer ESLint
```

## Configuration des services

### Supabase

Pour intégrer les variables publiques au formulaire navigateur lors du build, créez un fichier `.env` à la racine (ne le commitez pas) :

```dotenv
PUBLIC_SUPABASE_URL=https://<projet>.supabase.co
PUBLIC_SUPABASE_ANON_KEY=<clé-anon>
```

Dans les variables du Worker Cloudflare `formationia`, configurez aussi `SUPABASE_URL` et `SUPABASE_ANON_KEY`. Les routes serveur d’inscription, de connexion et de callback lisent ces variables au runtime. Configurez dans Supabase l’URL du site et l’URL de redirection vers `/api/auth/callback`.

### Stripe

Après la création du Worker, ajoutez les secrets Stripe sans les inscrire dans le dépôt :

```bash
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

Wrangler demande la valeur de chaque secret. La création ou la mise à jour d’un secret publie immédiatement une nouvelle version du Worker. Configurez le webhook Stripe vers `https://<domaine-du-site>/api/webhook`.

**Avant d’activer les paiements en production :** confirmez chaque association entre une offre, son `price_...` Stripe, son mode (`payment` ou `subscription`) et l’environnement Stripe (test ou live). Le webhook reconnaît actuellement `checkout.session.completed`, mais l’enregistrement des achats et des droits d’accès en base reste à implémenter.

## Déploiement sur Cloudflare Workers

Le Worker est nommé `formationia` dans `wrangler.jsonc`. Les variables Supabase doivent être configurées dans Cloudflare avant le déploiement. Les variables `PUBLIC_SUPABASE_*` doivent être présentes dans l’environnement de build.

1. Authentifiez Wrangler et vérifiez le compte cible :

   ```bash
   npx wrangler login
   npx wrangler whoami
   ```

2. Installez les dépendances, puis construisez et vérifiez l’artefact :

   ```bash
   npm ci
   npm run build
   npx wrangler deploy --dry-run --keep-vars
   ```

3. Publiez le Worker :

   ```bash
   npx wrangler deploy --keep-vars
   ```

`--keep-vars` préserve les variables configurées dans le tableau de bord Cloudflare. Une vérification `--dry-run` valide la compilation et l’empaquetage, mais ne publie pas le Worker et ne vérifie pas le fonctionnement des bindings externes.

La configuration Wrangler actuelle ne déclare pas de domaine personnalisé. Le fichier `CNAME` ne raccorde pas à lui seul `www.mariamsanoko.fr` au Worker : configurez le domaine ou la route dans Cloudflare avant de considérer ce domaine comme servi par le Worker.

## Structure du projet

- `src/pages/` : pages Astro et routes API.
- `src/components/` : composants de l’interface.
- `src/data/post/` : billets du blog.
- `src/lib/` : clients Stripe et Supabase.
- `wrangler.jsonc` : configuration du Worker Cloudflare.