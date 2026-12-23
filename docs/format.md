# The `.tierlist` format

A `.tierlist` file holds one tier list with its original images. It is an ordinary zip file with another
extension: rename it to `.zip` to look inside. The app accepts both extensions.

```
My tier list.tierlist
├── tierlist.json     describes the list
└── images/
    ├── 001.jpg       the original files, byte for byte
    └── 002.png
```

## `tierlist.json`

UTF-8 JSON. Example:

```json
{
  "format": "myown-tiermaker",
  "version": 1,
  "title": "My tier list",
  "tileShape": "square",
  "imageFit": "fill",
  "tiers": [
    {
      "name": "S",
      "color": "#f4736c",
      "items": [
        { "type": "image", "name": "Sunset", "image": "images/001.jpg" },
        { "type": "text", "name": "Just a text" }
      ]
    },
    { "name": "A", "color": "#f9ad66", "items": [] }
  ],
  "unranked": [
    {
      "type": "image",
      "name": "Mountain",
      "image": "images/002.png",
      "crop": { "zoom": 1.5, "x": 0.5, "y": 0.25 }
    }
  ]
}
```

Positions are given by the order: tiers from top to bottom, items from left to right.

| Field | Value |
| --- | --- |
| `format` | Always `"myown-tiermaker"`. |
| `version` | Version of the format, currently `1`. |
| `title` | Title of the list. May be empty. |
| `tileShape` | `"square"` (default), `"portrait"` (2:3) or `"landscape"` (16:9). |
| `imageFit` | `"fill"` (default): images fill their tile. `"whole"`: images are entirely visible. |
| `tiers` | The tiers, each with a `name`, a `color` (`#` and six hexadecimal digits) and its `items`. |
| `unranked` | The items that are not ranked yet. |

Items:

| Field | Value |
| --- | --- |
| `type` | `"image"` or `"text"`. |
| `name` | Text of the item, or name of the image. |
| `image` | Images only. Path of the file, directly inside `images/`. Several items may use the same file. |
| `crop` | Images only, optional. Framing chosen by hand. Without it, the image follows `imageFit`. |

In a `crop`, a `zoom` of 1 fills the tile exactly, and the maximum is 4. `x` and `y`, from 0 to 1, are the point
of the image shown at the center of the tile, starting from its top left corner.
[js/framing.mjs](../js/framing.mjs) has the details.

## What the app checks

The whole file is checked before anything is saved. If one check fails, the import is refused with
an explanation, and the existing lists do not change. An import always creates a new list.

- The file must be an undamaged zip, without a password, that contains `tierlist.json`.
- `format` must match, and `version` must not be newer than the app knows.
- Every field must have a valid value. Texts are always shown as plain text, never as HTML.
- Every image mentioned must be present and readable. Its type is recognized from its content,
  not from its extension: PNG, JPEG, GIF, WebP, AVIF or BMP. SVG is refused, because it can contain scripts.
- Fields the app does not know, and files that `tierlist.json` does not mention, are ignored.

Limits, mainly to stop files made to freeze the browser:

| | Maximum |
| --- | --- |
| Total size, once unpacked | 1 GB |
| One image | 100 MB |
| `tierlist.json` | 10 MB |
| Items | 5,000 |
| Tiers | 500 |
| Files in the zip | 10,100 |
| Each text | 1,000 characters |

## Changing the format

The code is in [js/tierlist-format.mjs](../js/tierlist-format.mjs) for `tierlist.json`,
and in [js/tierlist-file.mjs](../js/tierlist-file.mjs) for the file itself.

- Adding an optional field that older versions can safely ignore does not change `version`.
- Any other change increases `version` by one. The app must keep reading all earlier versions.
