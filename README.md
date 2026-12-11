# Icone Technologies — Maquette du site 2026

Maquette fonctionnelle (HTML, CSS, JS) pour présentation client. Aucune installation et aucune connexion internet nécessaires.

## Ouvrir la maquette

Dézipper le dossier, puis ouvrir **`index.html`** dans Chrome, Edge ou Safari (version récente).

- La navigation du site relie toutes les pages.
- Le bouton **« Pages de la maquette »**, en bas à gauche, permet d'aller directement à n'importe quelle page pendant la présentation.
- Pour la version mobile : réduire la fenêtre, ou utiliser le mode « appareil » des outils de développement (F12).

## Pages

| Fichier | Page |
|---|---|
| `index.html` | Accueil |
| `solution-visioconference.html` | Solution · Visioconférence & connectivité (modèle de page Solution) |
| `secteur-education.html` | Secteur · Éducation (modèle de page Secteur) |
| `realisations.html` | Réalisations (liste filtrable) |
| `realisation-fiche.html` | Fiche cas client (modèle) |
| `entreprise.html` | L'entreprise |
| `actualites.html` | Actualités (liste filtrable) |
| `article.html` | Article (modèle) |
| `contact.html` | Showroom & contact (devis en 3 étapes, réservation de visite) |

## Éléments interactifs à montrer

- **Accueil** : accroche animée, accordéon des secteurs (survol), apparitions au défilement.
- **Solution** : sélecteur de salle (Bulle, Réunion, Conseil, Amphi) avec plan animé.
- **Contact** : formulaire de devis pas à pas avec récapitulatif en direct, calendrier de visite.
- **Réalisations / Actualités** : filtres.
- **Article** : barre de progression de lecture.

Les animations au défilement utilisent les *scroll-driven animations* CSS (Chrome, Edge, Safari récents). Sur un navigateur qui ne les gère pas, le contenu s'affiche simplement, sans animation.

## Contenus à compléter

Tout ce qui est entre **[CROCHETS]** est à fournir par le client : photos, horaires, délais de réponse, cas clients, modules de formation, etc.
Les créneaux de visite et les envois de formulaires sont simulés : rien n'est réellement envoyé.

## Structure

```
index.html … contact.html   pages
css/fonts.css               polices embarquées (Inter, Space Grotesk, JetBrains Mono — licence OFL)
css/base.css                base commune + sommaire flottant de la maquette
css/icone.css               design system : couleurs, typo, boutons, navigation, sections de l'accueil
css/*.css                   styles propres à chaque type de page
js/dc-lite.js               micro-moteur de rendu de la maquette (gabarits + interactions)
js/maquette.js              sommaire flottant (à retirer en production)
img/                        logo vectorisé (rouge et blanc)
fonts/                      fichiers de polices + licences
```

## Notes pour l'intégration (Symfony / Twig)

- Chaque page contient son gabarit HTML dans `<template id="dc">`. Les `{{ … }}`, `<sc-for>` et `<sc-if>` se transposent directement en `{{ … }}`, `{% for %}` et `{% if %}` Twig.
- `js/dc-lite.js` sert uniquement à faire vivre la maquette. En production, rendre le HTML côté serveur et ne garder que de petits scripts pour l'accordéon, le sélecteur de salle, les filtres et le formulaire pas à pas.
- La couleur de marque est `#CD4332`, issue du logo. Les variables CSS sont définies en tête de `css/icone.css`.
- Le logo a été vectorisé depuis le PNG du site actuel : demander au client son fichier source.
