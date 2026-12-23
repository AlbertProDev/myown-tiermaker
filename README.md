# MyOwn-TierMaker

*[English below](#english)*

Une application web de tier lists, libre, gratuite, sans compte ni publicité.
Tout reste dans votre navigateur.

> **En construction.** Pour l'instant : tiers personnalisables, éléments en texte et glisser-déposer.
> La liste n'est pas encore sauvegardée : elle disparaît quand on recharge la page.

## Lancer en local

Il faut [Python](https://www.python.org/) ou n'importe quel serveur de fichiers statiques.
Dans le dossier du projet :

```
python -m http.server
```

Puis ouvrir <http://localhost:8000>. Ouvrir `index.html` par double-clic ne fonctionne pas :
les navigateurs bloquent les modules JavaScript dans ce mode.

## Projet indépendant

MyOwn-TierMaker est un projet indépendant. Il n'est ni affilié à TierMaker, ni approuvé par TierMaker.

## Licence

[MIT](LICENSE). Bibliothèques incluses : voir [vendor/README.md](vendor/README.md).

---

## English

A free and open source tier list web app, with no account and no ads.
Everything stays in your browser.

**Work in progress.** So far: custom tiers, text items and drag and drop. Lists are not saved yet.

To run it locally, run `python -m http.server` in the project folder, then open <http://localhost:8000>.
Opening `index.html` directly does not work, because browsers block JavaScript modules in that mode.

MyOwn-TierMaker is an independent project. It is neither affiliated with nor endorsed by TierMaker.

Released under the [MIT](LICENSE) licence.
