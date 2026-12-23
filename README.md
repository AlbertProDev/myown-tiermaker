# MyOwn-TierMaker

A free and open source tier list web app, with no account and no ads.
Everything stays in your browser.

> **Work in progress.** So far: custom tiers, images (with optional framing), text items and drag and drop.
> Lists are not saved yet: they disappear when you reload the page.

## Run it locally

You need [Python](https://www.python.org/) or any other static file server.
In the project folder:

```
python -m http.server
```

Then open <http://localhost:8000>. Opening `index.html` by double-clicking it does not work,
because browsers block JavaScript modules in that mode.

## Independent project

MyOwn-TierMaker is an independent project. It is neither affiliated with nor endorsed by TierMaker.

## Licence

[MIT](LICENSE). For the bundled libraries, see [vendor/README.md](vendor/README.md).
