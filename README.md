# MyOwn-TierMaker

A free and open source tier list web app, with no account and no ads.
Everything stays in your browser.

> **Work in progress.** So far: custom tiers, images (with optional framing), text items, drag and drop,
> automatic saving, several lists, high definition PNG export, list files to export and import,
> and offline use.

## Run it locally

You need [Python](https://www.python.org/) or any other static file server.
In the project folder:

```
python -m http.server
```

Then open <http://localhost:8000>. Opening `index.html` by double-clicking it does not work,
because browsers block JavaScript modules in that mode.

## Install it and use it offline

After your first visit, the app also opens without a connection, at the same address.
To get it as an app of its own, use your browser's menu:

- **Android** (Chrome): **Add to home screen**, then **Install**.
- **iPhone and iPad** (Safari): **Share**, then **Add to Home Screen**. Installed this way, the app may keep its lists
  separate from those in Safari: see below to move them.
- **Computer** (Chrome or Edge): the install icon in the address bar.

New versions are fetched each time you open the app while online. Updates never change your lists.
Clearing the site data in your browser deletes both the app and your lists: save the ones you want to keep first.

This needs an `https://` address or `localhost`. Opened from another device through a local network address,
such as `http://192.168.1.10:8000`, the app works, but only while connected.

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
