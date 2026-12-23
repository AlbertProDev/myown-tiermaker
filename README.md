# MyOwn-TierMaker

Make tier lists with your own images. Free and open source, with no account, no ads and no tracking:
everything stays in your browser.

# Why ?
I wanted personal features, and a simple web-app. 
You can host your own or open its github pages. The rest of the README is written by Claude.

**[Open the app](https://albertprodev.github.io/myown-tiermaker/)**

![A tier list about the weather, with tiers from S to D](docs/screenshot.png)

- **Your tiers:** S, A, B, C, D and Unranked to start with. Add, rename, recolor, reorder or delete them.
- **Your images:** choose several files at once, drop them on the page, or paste them. Text items work too.
- **Any image size:** images fill their tile, or show whole. You can also adjust the framing one by one.
- **Phone and computer:** drag items, or tap one and then its destination. Everything also works with a keyboard.
- **Several lists,** saved automatically, with undo and redo.
- **High definition PNG export,** drawn from your original images, with no watermark.
- **Backup files:** a `.tierlist` file holds a list and its original images.
- **Works offline,** and can be installed as an app. Dark by default, with a light theme.

## Use it online

Open <https://albertprodev.github.io/myown-tiermaker/>. There is nothing to install and no account to create.

To put your own copy online, for free, see [docs/publishing.md](docs/publishing.md).

## Install it and use it offline

After your first visit, the app also opens without a connection, at the same address.
To get it as an app of its own, use your browser's menu:

- **Android** (Chrome): **Add to home screen**, then **Install**.
- **iPhone and iPad** (Safari): **Share**, then **Add to Home Screen**. Installed this way, the app may keep its lists
  separate from those in Safari: see below to move them.
- **Computer** (Chrome or Edge): the install icon in the address bar.

New versions are fetched each time you open the app while online. Updates never change your lists.

This needs an `https://` address or `localhost`. Opened from another device through a local network address,
such as `http://192.168.1.10:8000`, the app works, but only while connected.

## Run it locally

You need [Python](https://www.python.org/) or any other static file server.
Download or clone this repository, then, in its folder:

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

Clearing the site data in your browser deletes the app and all your lists: save the ones you want to keep first.

## Privacy

- Your lists and images are never sent anywhere. The app has no server, no cookies and no analytics,
  and its [security policy](index.html) blocks connections to other websites.
- As with any website, the host of the online version (GitHub, for GitHub Pages) can see visitors' IP addresses.
- Images are kept exactly as you added them. A photo may contain the place and date where it was taken, and
  **a `.tierlist` file includes that information**. PNG pictures do not. Keep this in mind before sharing a file.

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Go from one item or button to the next |
| Enter or Space, on an item | Choose where to move it, adjust it or delete it |
| Escape | Cancel, or close a window |
| Ctrl+Z | Undo |
| Ctrl+Y or Ctrl+Shift+Z | Redo |
| Ctrl+V | Add the copied image |

On a Mac, use Cmd instead of Ctrl (Cmd+Shift+Z to redo).
Undo covers the last 100 changes to the list on screen, until you open another list or reload the page.

## Contributing

Bug reports, ideas and changes are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Independent project

MyOwn-TierMaker is an independent project. It is neither affiliated with nor endorsed by TierMaker.

## Licence

[MIT](LICENSE). For the bundled libraries, see [vendor/README.md](vendor/README.md).
