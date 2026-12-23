# MyOwn-TierMaker

A free and open source tier list web app, with no account and no ads.
Everything stays in your browser.

> **Work in progress.** So far: custom tiers, images (with optional framing), text items, drag and drop,
> automatic saving, several lists, high definition PNG export, and list files to export and import.

## Run it locally

You need [Python](https://www.python.org/) or any other static file server.
In the project folder:

```
python -m http.server
```

Then open <http://localhost:8000>. Opening `index.html` by double-clicking it does not work,
because browsers block JavaScript modules in that mode.

## Move or back up your lists

Lists are stored by your browser, separately for each browser and each address. The online version and
a local copy therefore do not share their lists. To move a list, or to keep a backup:

1. Open the list, choose **Export**, then **Save .tierlist file**. The file holds the list and its original images.
2. In the other browser or address, open **My lists** and choose **Import a list**, or drop the file on the page.

Importing always creates a new list, and never changes the ones you have.
The file is an ordinary zip, described in [docs/format.md](docs/format.md).

## Independent project

MyOwn-TierMaker is an independent project. It is neither affiliated with nor endorsed by TierMaker.

## Licence

[MIT](LICENSE). For the bundled libraries, see [vendor/README.md](vendor/README.md).
