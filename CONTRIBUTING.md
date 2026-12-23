# Contributing

Thank you for your help! The project is plain HTML, CSS and JavaScript: no framework, nothing to install,
nothing to build. Edit a file, reload the page, and you see the result.

## Start

1. Fork and clone the repository.
2. In its folder, run `python -m http.server`, then open <http://localhost:8000>.
3. Keep the browser's console open (F12): the app reports problems there.

The first time, reading [js/list.mjs](js/list.mjs), then [js/store.mjs](js/store.mjs) and
[js/view.mjs](js/view.mjs), is enough to understand how everything fits together.

## How it works

```
click, drag, key  →  change() in store.mjs  →  new list  →  the page is updated (view.mjs)
                     using list.mjs                      →  the list is saved (autosave.mjs)
```

The list is plain data. The functions of `list.mjs` never modify it: they return a new one. Undo only has to keep
the previous versions. Images are stored apart, and the list refers to them by id.

| To change… | Look in |
| --- | --- |
| Any text of the interface, or translate it | `js/texts.mjs` |
| Colors, sizes, both themes | `css/style.css`, `js/theme.mjs` |
| What a list contains, and the operations on it | `js/list.mjs` |
| Undo and redo | `js/store.mjs`, `js/history.mjs` |
| How the list is displayed | `js/view.mjs`, `js/framing.mjs` |
| Drag and drop, or moving without dragging | `js/drag.mjs`, `js/selection.mjs` |
| Adding and reading images | `js/add-images.mjs`, `js/image-files.mjs`, `js/image-store.mjs` |
| Saving, several lists, several tabs | `js/storage.mjs`, `js/autosave.mjs`, `js/lists.mjs`, `js/tabs.mjs` |
| The PNG picture | `js/board-layout.mjs`, `js/board-image.mjs`, `js/text-wrap.mjs` |
| `.tierlist` files | `js/tierlist-format.mjs`, `js/tierlist-file.mjs`, `js/safe-zip.mjs`, [docs/format.md](docs/format.md) |
| Windows | `js/*-dialog.mjs` |
| Offline use | `service-worker.mjs`, `offline-files.json` |

Each file starts with a comment that explains its role.

## Rules

These protect the people who use the app:

- **Nothing leaves the browser.** No account, analytics, advertising, external font or CDN.
- **No secret.** The app needs no key or password. Never commit one, nor any personal data.
- **Imported data is untrusted.** Show it with `textContent`, never `innerHTML`, and check it in `tierlist-format.mjs`.
- **Never lose a list.** An import creates a new list. A change to the stored data must still open the existing ones.
- **No copyrighted images,** including in examples and screenshots.

And these keep the project simple:

- Use relative paths only (`js/main.mjs`, not `/js/main.mjs`): the site is often served from a subfolder.
- Name modules `.mjs`: on some computers, Python serves `.js` files with a type that browsers refuse for modules.
- **When you add, rename or delete a file of the app, update `offline-files.json`.** Otherwise it will be missing
  offline: the console shows a warning.
- Do not edit the files in `vendor/`. To update a library, see [vendor/README.md](vendor/README.md).
- Write comments that explain why, in simple English.

## Before you send a change

Try it in a narrow window (360 pixels) as well as a wide one, and in both themes. In the browser's developer tools,
the device toolbar simulates a phone, including touch. Depending on what you changed, check that:

- a list with images is still there, and identical, after reloading the page;
- a list exported to a `.tierlist` file, then imported, is identical;
- a wrong file (a text file renamed to `.tierlist`, for instance) is refused, and your lists do not change;
- the exported picture matches the screen, and images are not distorted;
- everything can be done with the keyboard alone, and the focus stays visible;
- the app still opens once the server is stopped;
- undo brings back exactly what was there.

Then open a pull request that says what changes for the user, and how you checked it. Small ones are easier to review.

## Report a problem

Open an issue with your device, your browser and its version, what you did, and the exact message shown by the app.
If a file causes the problem, please do not attach private images.
