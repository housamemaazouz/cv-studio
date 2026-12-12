# CV Atelier

Un atelier de CV dans le navigateur : vous entrez vos informations une fois, le site les met en page dans sept modèles A4, écrit votre lettre de motivation et sort un PDF via l'impression du navigateur.

Aucun serveur, aucun compte, aucune collecte : tout vit dans le `localStorage` de la personne qui utilise le site.

## Pages

| Page | Rôle |
| --- | --- |
| `index.html` | Présentation, aperçus réels des modèles |
| `builder.html` | Formulaire complet + aperçu A4 en direct, enregistrement automatique |
| `templates.html` | Galerie des sept modèles, filtres, application en un clic |
| `preview.html` | Aperçu plein écran, zoom, changement de modèle et de couleur |
| `export.html` | Réglages du fichier, instructions d'impression, export HTML et JSON |
| `cover-letter.html` | Générateur de lettre de motivation (FR / EN / les deux) |
| `guide.html` | Guide de rédaction : puces, profil, mots de l'annonce, checklist |
| `about.html` | Fonctionnement, données, limites |
| `404.html` | Page d'erreur |

## Les sept modèles

`sidebar` (Atelier) · `classic` (Classique) · `twocol` (Colonnes) · `minimal` (Épuré) · `creative` (Créatif) · `academic` (Académique) · `compact` (Compact)

Chaque modèle est une fonction de rendu dans `js/render.js` et un bloc CSS dans `css/cv-templates.css`. Le contenu est identique, seule la mise en page change.

## Structure

```
.
├── index.html, builder.html, templates.html, preview.html,
│   export.html, cover-letter.html, guide.html, about.html, 404.html
├── css/
│   ├── app.css           interface (navigation, cartes, formulaires)
│   ├── cv-templates.css  les sept CV + feuille de style d'impression
│   └── fonts.css         polices auto-hébergées
├── fonts/                Fraunces, Inter, Source Serif 4 (woff2)
├── js/
│   ├── data.js           CV d'exemple, registre des modèles, options
│   ├── store.js          état, localStorage, utilitaires, helpers UI
│   ├── render.js         moteur de rendu des sept modèles
│   ├── shell.js          navigation latérale et tiroir mobile
│   ├── builder.js        formulaire, aperçu en direct, photo, import/export
│   ├── templates-page.js galerie
│   ├── preview-page.js   aperçu, zoom
│   ├── export-page.js    impression, export HTML/JSON
│   ├── letter.js         générateur de lettre FR/EN
│   ├── letter-page.js    page lettre
│   └── home.js           page d'accueil
└── vendor/               Bootstrap 5.3 (CSS + JS)
```

## Lancer en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Un serveur local est nécessaire : les pages utilisent `fetch` et le stockage local, ce qui ne fonctionne pas depuis `file://`.

## Exporter un PDF

1. Bouton **Imprimer / Enregistrer en PDF** (ou `Ctrl`/`⌘` + `P`).
2. Destination : *Enregistrer au format PDF*.
3. Plus de paramètres : marges **Aucune**, échelle **100 %**, **Graphiques d'arrière-plan** cochés.

## Données

Tout est stocké sous les clés `cvatelier.cv.v1` et `cvatelier.letter.v1`. L'éditeur propose une copie `.json` pour sauvegarder ou changer d'appareil.

## Licence

MIT.

## Relance / CV Atelier

Ces deux sites partagent un profil et un historique de documents via `localStorage`, décrit dans [BRIDGE.md](BRIDGE.md) et `bridge.js`.
