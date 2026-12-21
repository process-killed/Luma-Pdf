# Embedding Luma PDF

One iframe, no SDK, no API key. The embed is a chrome-light viewer driven by URL
parameters and controlled from the parent page with `postMessage`.

```html
<iframe src="embed.html?file=https://example.com/report.pdf"
        width="100%" height="700" style="border:0"
        loading="lazy" allowfullscreen title="Report"></iframe>
```

The PDF must be reachable from the visitor's browser and served with CORS headers —
Luma ships no proxy and will tell you plainly when a server blocks the read.

---

## Parameters

Everything is optional except `file`. Unknown parameters are ignored; invalid values fall
back to a default and are reported in the console.

### Source and loading

| Parameter | Values | Default | What it does |
| --- | --- | --- | --- |
| `file` | absolute URL | — | The PDF to display (required) |
| `poster` / `lazy` | `0` `1` | `0` | Show a cover card with an **Open document** button instead of downloading immediately |
| `title` | text | file name | Title on the cover card and in the toolbar |
| `posterText` | text | — | One line under the cover title |

`poster` is the feature that makes a page with several embeds feel fast: nothing is
downloaded until the reader asks for it, and the card shows the file size (from a `HEAD`
request) so the click is informed.

### Navigation

| Parameter | Values | Default | What it does |
| --- | --- | --- | --- |
| `page` | 1…n | `1` | Page to open on load |
| `zoom` | `page-width` `page-fit` `actual` `50`…`500` | `page-width` | Initial zoom |
| `fit` | `width` `page` `auto` | `auto` | Alias for the fit behaviour |
| `pages` | `3-7`, `1,4,9-12` | whole document | Restrict the embed to a page range |

With `pages`, navigation is clamped to the range, the counter shows **relative** numbers
("2 / 5"), and scrolling past the end snaps back to the edge of the range. Useful for a
preview of a paid document.

### Chrome

| Parameter | Default | What it does |
| --- | --- | --- |
| `toolbar` | `1` | The viewer toolbar |
| `sidebar` | `0` | Thumbnails + outline panel |
| `navigation` | `1` | Page controls |
| `search` | `1` | In-document search |
| `download` `print` `fullscreen` | `1` | The three action buttons |
| `controls` | `auto` | `auto` / `always` / `never` on touch |
| `mobileToolbar` | `1` | Compact bottom bar on phones |
| `minimal` | `0` | Strip secondary controls |
| `hideLogo` | `0` | Hide the Luma mark |

### Appearance

| Parameter | Values | What it does |
| --- | --- | --- |
| `theme` | `light` `dark` `auto` | Chrome theme |
| `background` | `light` `dark` `sepia` `slate` `paper` | Reading surface behind pages |
| `pageMode` | `vertical` `single` `horizontal` `spread` `book` | Page layout |
| `scroll` | `vertical` `horizontal` | Shortcut for the axis |
| `spread` | `0` `1` | Shortcut for two-page display |
| `direction` | `ltr` `rtl` | Reading direction |
| `language` | BCP-47-ish tag | `lang` attribute |

### Branding

| Parameter | Values | What it does |
| --- | --- | --- |
| `accent` | `#rgb` or `#rrggbb` | Recolours active buttons, the progress bar and highlights |
| `brand` | ≤40 chars | Replaces “Luma PDF” in the toolbar |
| `brandUrl` | http(s) URL | Where the brand name points |
| `logo` | http(s) URL | Square image shown instead of the Luma mark |
| `watermark` | ≤120 chars | Faint text over the pages |
| `watermarkOpacity` | `0.05`–`0.6` | How strong it is |
| `watermarkPos` | `diagonal` `tiled` `corner` | Layout of the mark |

Only hex colours and http(s) URLs are accepted; anything else is dropped before it reaches
the DOM or CSS.

### Integration

| Parameter | Default | What it does |
| --- | --- | --- |
| `responsive` | `0` | Post `luma:height` so the host can size the iframe |
| `sync` | `0` | Write `#page=N` to the URL so the current page can be shared |
| `parent` | — | Origin allowed to command the viewer (`https://example.com`) |
| `origin` / `allowOrigins` | — | Comma-separated allowlist (older form) |

`parent` is the friendlier single-origin form. A message from an origin that is not allowed
is ignored — the embed is not scriptable by strangers.

### Features

| Parameter | Default | What it does |
| --- | --- | --- |
| `annotations` | `0` | Annotation tools in the embed |
| `outline` | `0` | Outline tab in the sidebar |
| `readonly` | `0` | Disable annotations, download and print |
| `minimal` | `0` | Reduce the chrome |

---

## Presets

The generator ships ready-made configurations:

| Preset | What it is |
| --- | --- |
| `minimal` | Bare viewer |
| `professional` | Full toolbar + sidebar |
| `reading` | Paper background, no download |
| `dark` | Dark theme and dark reading surface |
| `mobile` | Bottom bar, no print/download |
| `docs` | Sidebar + outline, no download |
| `presentation` | No chrome, one page at a time, fit page |
| `preview` | Cover card, single page, "Preview" watermark |
| `branded` | Accent colour, your brand name, no Luma mark |
| `tour` | Annotations, responsive height, URL sync |

---

## Events

The embed posts these to `window.parent`:

| Event | Detail |
| --- | --- |
| `luma:ready` | `{ version, config }` — sent before the PDF loads, so you can queue commands |
| `luma:poster` | `{ title, file }` — the cover is showing |
| `luma:loadRequested` | `{ file }` — the reader pressed **Open document** |
| `luma:loaded` | `{ pages, shown, range, title, author, … }` |
| `luma:pageChanged` | `{ page, total, shownPage, shownTotal, range }` |
| `luma:zoomChanged` | `{ percent, scale }` |
| `luma:searchCompleted` | `{ term, matches, page }` |
| `luma:selection` | `{ text, page }` — the reader selected text |
| `luma:height` | `{ height, width }` — only with `responsive=1` |
| `luma:annotationChanged` | `{ count }` |
| `luma:fullscreenChanged` | `{ fullscreen }` |
| `luma:documentInfo` | Title, author, producer, page count |
| `luma:error` | `{ code, message }` |

---

## Commands

Send `{ type: 'luma', command, payload, id }`. The reply is
`{ type: 'luma:response', command, id, ok, result | error }`.

| Command | Payload | Result |
| --- | --- | --- |
| `load` | — | Loads a document that was waiting behind the cover |
| `getState` | — | Page, shown page, zoom, mode, theme, accent, counts |
| `setPage` | `{ page }` | Jumps to a page (relative when a range is active) |
| `setPageMode` | `{ mode }` | `vertical` `single` `horizontal` `spread` `book` |
| `setZoom` | `{ zoom }` | Zoom percent or fit keyword |
| `nextPage` / `previousPage` | — | Steps inside the range |
| `rotate` | `{ degrees }` | Rotates the view |
| `setTheme` | `{ theme }` | `light` `dark` `auto` |
| `setBackground` | `{ background }` | Reading surface |
| `setAccent` | `{ accent }` | Hex colour |
| `searchText` | `{ text }` | Starts a search |
| `getMatches` | — | Matches with page numbers |
| `nextMatch` / `previousMatch` | — | Steps through matches |
| `clearSearch` | — | Clears highlights |
| `getPageText` | `{ page }` | Extracted text of one page |
| `scrollToText` | `{ text }` | Scrolls to the phrase and highlights it |
| `highlightRange` | `{ text }` | Highlights without scrolling |
| `snapshot` | `{ page }` | PNG data URL of a page, rendered sharp on demand |
| `getAnnotations` | — | Items with type, page and geometry |
| `clearAnnotations` | — | Removes every mark |
| `print` / `download` | — | Chrome actions |
| `toggleSidebar` / `toggleFullscreen` | — | Chrome actions |
| `getDocumentInfo` | — | Metadata |
| `open` | `{ url }` | Replaces the document |

---

## Parent-side bridge

```js
import { createLumaBridge } from './js/embed/api.js';

const luma = createLumaBridge(document.querySelector('iframe'), {
  origin: 'https://your-site.example'
});

luma.on('luma:pageChanged', ({ shownPage, shownTotal }) => {
  console.log(`page ${shownPage} of ${shownTotal}`);
});

luma.on('luma:selection', ({ text, page }) => {
  quoteBox.value = text;            // "quote this passage"
});

luma.on('luma:height', ({ height }) => {
  frame.style.height = `${height}px`;   // responsive embed
});

await luma.getState();              // { page, zoom, mode, … }
await luma.setPage(4);
const shot = await luma.snapshot(4);   // { dataUrl, width, height }
```

Every method returns a promise that rejects with a readable message if the embed does not
answer within the timeout.

---

## Recipes

### A cover that loads on click (fast pages)

```html
<iframe src="embed.html?file=/report.pdf&poster=1&title=Annual%20report&posterText=38%20pages"
        width="100%" height="480" style="border:0" loading="lazy"></iframe>
```

### Preview the first five pages of a paid document

```
embed.html?file=/sample.pdf&pages=1-5&watermark=Sample&watermarkPos=tiled&download=0&print=0
```

### Match your brand

```
embed.html?file=/menu.pdf&accent=%23e11d48&brand=Acme&brandUrl=https://acme.example&logo=https://acme.example/logo.png&hideLogo=1
```

### A quote button that reads the selection

```js
luma.on('luma:selection', ({ text }) => { document.querySelector('#quote').value = text; });
```

### An iframe that is always exactly as tall as the page

```js
luma.on('luma:height', ({ height }) => { frame.height = height; });
// and add &responsive=1 to the URL
```

---

## Security

* Messages from origins other than the parent (or the `parent`/`allowOrigins` list) are ignored.
* Payloads are flattened to primitives and validated per command; nothing is evaluated.
* `file`, `logo`, `brandUrl` and `open` accept only `http(s)`; `accent` accepts only hex.
* The embed never writes to the parent page — it only posts messages.
