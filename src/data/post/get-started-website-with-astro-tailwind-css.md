---
publishDate: 2026-11-26T00:00:00Z
author: Mariam Sanoko
title: Démarrer un site avec Astro et Tailwind CSS
excerpt: Les étapes essentielles pour créer un site rapide avec Astro, structurer ses pages et appliquer un design Tailwind CSS.
image: https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80
category: Tutoriels
tags:
  - astro
  - tailwind css
  - développement web
---

Astro est adapté aux sites qui doivent charger rapidement et rester simples à maintenir. Il génère une page à partir de chaque fichier placé dans `src/pages`, tandis que Tailwind CSS permet de composer le design avec des classes utilitaires.

## Créer le projet Astro

Installez une version de Node.js prise en charge par Astro, puis créez un projet avec l’assistant officiel :

```bash
npm create astro@latest mon-site
cd mon-site
npm install
```

Choisissez un modèle de départ, puis lancez le serveur de développement avec `npm run dev`. Astro affiche l’adresse locale dans le terminal et recharge la page lorsque vous modifiez les fichiers.

![Un ordinateur portable affichant du code dans un environnement de développement web](https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80)

## Ajouter Tailwind CSS

Suivez la procédure d’installation Tailwind recommandée pour la version d’Astro choisie. L’intégration doit être déclarée dans la configuration Vite d’Astro, et la feuille de style globale doit importer Tailwind. Cette méthode permet au compilateur de ne conserver que les styles utilisés par le site.

Dans un composant Astro, les classes utilitaires s’ajoutent directement aux éléments HTML :

```astro
<main class="mx-auto max-w-3xl px-6 py-16">
  <h1 class="text-4xl font-bold tracking-tight">Mon site avec Astro</h1>
  <p class="mt-4 text-slate-600">Un site clair, rapide et facile à faire évoluer.</p>
</main>
```

![Du code affiché sur un écran pendant la création d’un site web](https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1600&q=80)

## Organiser les pages et les composants

Créez `src/pages/index.astro` pour l’accueil et un fichier par page, par exemple `src/pages/a-propos.astro`. Placez les éléments réutilisables — navigation, pied de page et boutons — dans `src/components`, puis importez-les dans vos pages.

Gardez le contenu et la présentation faciles à parcourir : une hiérarchie de titres logique, des liens explicites, des images accompagnées d’un texte alternatif et une mise en page adaptée aux petits écrans.

## Vérifier avant publication

Quand les pages sont prêtes, exécutez `npm run build` pour vérifier la compilation et générer la version de production. Corrigez les erreurs signalées, testez les liens et prévisualisez le résultat avec le script de prévisualisation fourni par votre projet avant de publier.

Astro et Tailwind évoluent régulièrement : vérifiez leurs guides officiels pour choisir une intégration compatible avec les versions installées, plutôt que de copier une configuration ancienne.