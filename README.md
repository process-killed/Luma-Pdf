<div align="center">

<img src="assets/readme/banner.webp" alt="Luma PDF — every PDF, handled in your browser" width="100%">

<br>

**A complete PDF workspace that never uploads your files.**
Read · search · annotate · fill forms · sign · edit · convert · OCR · protect · **record guided tours** · **process audio** — all in one static folder.

<br>

[![Version](https://img.shields.io/badge/version-1.10.1-6d4aff?style=for-the-badge&labelColor=14141c)](CHANGELOG.md)
[![Tools](https://img.shields.io/badge/tools-65-1f9d8b?style=for-the-badge&labelColor=14141c)](#-the-toolbox)
[![No backend](https://img.shields.io/badge/backend-none-e0533f?style=for-the-badge&labelColor=14141c)](#-privacy--security)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-4c6ef5?style=for-the-badge&labelColor=14141c)](#-pwa--offline)
[![Licence](https://img.shields.io/badge/licence-MIT-f0a72a?style=for-the-badge&labelColor=14141c)](LICENSE)

[![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](#-technology)
[![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](#-technology)
[![JavaScript](https://img.shields.io/badge/vanilla%20ES%20modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](#-technology)
[![PDF.js](https://img.shields.io/badge/PDF.js-3.11.174-FF6600?style=flat-square)](#-technology)
[![pdf-lib](https://img.shields.io/badge/pdf--lib-1.17.1-2b2b2b?style=flat-square)](#-technology)
[![Web Audio](https://img.shields.io/badge/Web%20Audio-OfflineAudioContext-8b5cf6?style=flat-square)](#-the-audio-engine)
[![IndexedDB](https://img.shields.io/badge/storage-IndexedDB-3b82f6?style=flat-square)](#-storage--data-model)

<br>

**[Open the app](index.html)** · **[Viewer](viewer.html)** · **[65 tools](tools.html)** · **[GuidedPath](guidedpath.html)** · **[Developer docs](docs.html)** · **[Contact](contact.html)**

<br>

<a href="https://t.me/Process_killed"><img src="https://img.shields.io/badge/Telegram-@Process__killed-229ED9?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram"></a>
<a href="https://github.com/process-killed"><img src="https://img.shields.io/badge/GitHub-process--killed-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"></a>

</div>

---

<div align="center">

### Table of contents

**[Why this exists](#-why-this-exists)** · **[Screenshots](#-a-look-around)** · **[Surfaces](#-what-you-get)** · **[GuidedPath](#-guidedpath--turn-a-document-into-a-journey)** · **[The toolbox](#-the-toolbox)** · **[Audio engine](#-the-audio-engine)** · **[The viewer](#-the-viewer)** · **[Architecture](#-architecture)** · **[Performance](#-performance)** · **[PWA](#-pwa--offline)** · **[Storage](#-storage--data-model)** · **[Embedding](#-embedding--javascript-api)** · **[Quick start](#-quick-start)** · **[Structure](#-project-structure)** · **[Support](#-browser-support)** · **[Privacy](#-privacy--security)** · **[Limitations](#-known-limitations)** · **[Roadmap](#-roadmap)** · **[Credits](#-credits--licence)**

</div>

---

## ✨ Why this exists

Most "free online PDF tools" ask you to **upload** the document first. That means a copy of your
contract, medical report or ID now lives on someone else's server, under someone else's retention
policy, behind someone else's backup. Luma PDF takes the opposite position:

> **The file never leaves the device. There is no server to leave it to.**

Everything below runs in the tab: PDF rendering, form filling, page surgery, OCR, encryption, audio
DSP, even the "backend" — which is IndexedDB. The whole application is a folder of static files you
can host anywhere, or open from a USB stick.

| | Typical online PDF site | **Luma PDF** |
| --- | --- | --- |
| Your file | Uploaded to a server | **Never leaves the browser** |
| Account | Required for anything useful | **None** |
| Works offline | No | **Yes — installable PWA** |
| Speed | Round trip per action | **Local: no network at all** |
| Limits | "Free: 2 files/day" | **None** |
| Cost | Subscription | **Free, MIT** |
| Your data after you leave | Unknown | **Nothing to keep** |

---

## 📸 A look around

<div align="center">
<img src="assets/readme/home.webp" alt="Luma PDF homepage" width="100%">
<sub><b>Home</b> — one drop zone, a link box, and 65 tools one click away.</sub>
</div>

<br>

<div align="center">
<img src="assets/readme/viewer.webp" alt="The PDF viewer" width="100%">
<sub><b>Viewer</b> — thumbnails, text layer, annotation tools, and a toolbar that hides what you do not need.</sub>
</div>

<br>

<table>
<tr>
<td width="50%"><img src="assets/readme/viewer-dark.webp" alt="Dark theme with the annotation palette"><br><sub><b>Dark theme</b> + annotation palette</sub></td>
<td width="50%"><img src="assets/readme/tools.webp" alt="The 65-tool catalogue"><br><sub><b>65 tools</b> in seven categories</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/readme/guidedpath.webp" alt="GuidedPath library"><br><sub><b>GuidedPath library</b> — your recorded tours</sub></td>
<td width="50%"><img src="assets/readme/contact.webp" alt="Contact page"><br><sub><b>Contact</b> — GitHub, Telegram, bug-report checklist</sub></td>
</tr>
</table>

<table align="center">
<tr>
<td align="center" width="50%"><img src="assets/readme/mobile-viewer.webp" alt="Mobile viewer" width="290"><br><sub><b>Phone viewer</b> — one fixed bar, thumb-sized targets, safe-area aware</sub></td>
<td align="center" width="50%"><img src="assets/readme/mobile-home.webp" alt="Mobile home" width="290"><br><sub><b>Phone home</b> — the same design system, one column</sub></td>
</tr>
</table>

---

## 🧩 What you get

| Surface | File | What it does |
| --- | --- | --- |
| **Viewer** | `viewer.html` | 5 layouts (continuous, single, horizontal, spread, book), RTL, presentation + distraction-free modes, 25–500 % zoom with pinch and cursor-anchored wheel, drag-to-pan, whole-document search on the real text layer, thumbnails, outline, bookmarks, text-snapped annotations, **AcroForm filling**, a **signature library**, export to a new PDF |
| **Tools** | `tools.html` | **65 utilities** — 39 for PDF, 26 for audio (see [the toolbox](#-the-toolbox)) |
| **GuidedPath** | `guidedpath.html` | Record a narrated, interactive walkthrough of a PDF and share it as one `.lumatour` file |
| **Editor** | `editor.html` | Page organiser (multi-select, drag, rotate, duplicate, delete, blank pages, undo/redo) + export-time text, image, watermark and page-number overlays |
| **Embed** | `embed.html` | Chrome-light viewer driven by 26 URL parameters, with a `postMessage` API and strict origin checks |
| **Generator** | `embed-generator.html` | Live preview, presets, generated URL and iframe snippet |
| **Library** | `library.html` | Local-only document library: reading positions, favourites, storage controls |
| **Docs** | `docs.html` | Embedding, API, deployment, CORS, security, performance, testing, GuidedPath |
| **Contact** | `contact.html` | GitHub, Telegram and what a useful bug report looks like |

No placeholder buttons. Features that a browser genuinely cannot do say so, in the UI, at the point
where you would expect them.

---

## 🧭 GuidedPath — turn a document into a journey

A GuidedPath is a **recorded walkthrough**: page changes, zooms, spotlights, explanations, quizzes,
checkpoints and your own voice, replayed cinematically for whoever opens it next.

<div align="center">
<img src="assets/readme/studio.webp" alt="GuidedPath studio: recorder, timeline and step inspector" width="100%">
<sub><b>Studio</b> — record a step, edit it on the right, preview it instantly.</sub>
</div>

<br>

<div align="center">
<img src="assets/readme/player.webp" alt="GuidedPath player with spotlight and explanation panel" width="100%">
<sub><b>Player</b> — the document dims, the important region stays lit, the explanation appears beside it.</sub>
</div>

### Three surfaces, one viewer

| Where | URL | Purpose |
| --- | --- | --- |
| Library | `guidedpath.html` | Create, import, search, rename, duplicate, export, delete |
| Studio | `viewer.html?studio=<tourId>` | Record and edit, over the real viewer |
| Player | `viewer.html?play=<tourId>` | Cinematic playback |

### The lifecycle of a tour

```mermaid
flowchart LR
    A([Pick a PDF]) --> B[Saved to library<br/>+ SHA-256 fingerprint]
    B --> C{Studio}
    C -->|record| D[Page · Zoom · Spotlight]
    C -->|manually| E[Text · Quiz · Checkpoint · Link]
    C -->|microphone| F[Voice narration<br/>MediaRecorder]
    D --> G[(IndexedDB<br/>tours + assets)]
    E --> G
    F --> G
    G --> H[Export .lumatour]
    H -->|ZIP + manifest| I([Share the file])
    I --> J{Import on another device}
    J -->|PDF already there| K[Plays immediately]
    J -->|PDF missing| L[Ask for the PDF<br/>verify fingerprint]
    L --> K
    G --> M[Play in the browser]
    M --> N{Same tour, any screen}
```

### Nine step types

| Step | What it does | Stored |
| --- | --- | --- |
| **Page** | Navigate to a page | page index |
| **Spotlight** | Dim everything, cut holes over up to 12 regions | normalised rects + opacity + border |
| **Smart zoom** | Frame a region at a chosen scale | scale + centre + transition |
| **Explanation** | Rich-text panel beside the document | markdown-lite |
| **Voice narration** | Your recording for this step | audio asset + volume |
| **Image focus** | Zoom to a diagram or chart | like smart zoom |
| **Checkpoint** | Pause and ask the reader to confirm | message + button label |
| **Quiz** | Multiple choice, true/false or short answer, scored | question + options + answer + explanation |
| **External resource** | A useful link, clearly marked | `http(s)` only, never auto-loaded |

### Coordinates that survive devices

Everything positional is stored **normalised to the page box** (`x`, `y`, `w`, `h`, `r` between
0 and 1). A spotlight recorded on a 390 px phone lands in exactly the same place on a 1280 px
monitor at a different zoom — verified identical in both cases.

```jsonc
// a spotlight step, exactly as it is stored
{
  "id": "step-mx0a2f-1",
  "type": "spotlight",
  "page": 2,
  "title": "This diagram",
  "duration": 3000,
  "spotlight": {
    "regions": [{ "x": 0.12, "y": 0.28, "w": 0.70, "h": 0.14, "r": 0 }],
    "opacity": 0.55,
    "border": 2,
    "animate": true
  }
}
```

### The `.lumatour` package

A tour exports as a ZIP. **The PDF is never inside it** — tours reattach to their document by
fingerprint, so a 40 MB PDF does not travel with a 300 KB tour.

```text
chemistry-walkthrough.lumatour
├── manifest.json            format, version, steps, asset references
├── thumbnail.webp           first-page preview for the library card
├── metadata/document.json   filename, fingerprint, page count
└── assets/
    └── narration/
        ├── asset-mx0a2f-1.webm
        └── asset-mx0a2f-2.webm
```

**Fingerprint strategy** — stable, documented, and cheap:

```text
sha256( fileSize | first 64 KiB | last 64 KiB )
```

Page count is deliberately *excluded*: it is not known when a tour is created, and mixing it in
made the same file hash differently depending on when it was measured.

Imported packages are treated as **untrusted input**: archive paths must be relative and free of
`..`, entry counts and sizes are capped, narration MIME types are whitelisted, every step is
re-validated, and only `http(s)` links survive. No JavaScript from a package is ever executed and no
external resource is loaded automatically.

---

## 🧰 The toolbox

**65 tools**, all running locally. Every one has a real implementation, real parameters and a
downloadable result.

<details>
<summary><b>📄 Organise pages — 11 tools</b></summary>

| Tool | What it does |
| --- | --- |
| Merge PDFs | Combine documents in the order shown |
| Split PDF | Split by range, or one file per page |
| Extract pages | Save only the pages you choose |
| Delete pages | Remove pages without touching the original |
| Reorder pages | Rebuild in a new order you type or paste |
| Rotate PDF | 90°, 180°, 270° — all or some pages |
| Crop PDF | Trim margins with a crop box |
| Auto-crop margins | Detect the printed area and trim the rest |
| Resize pages | Scale onto a standard paper size |
| Duplicate pages | Repeat selected pages in place |
| N-up sheets | 2/4/6/9 per sheet, or a saddle-stitch booklet |

</details>

<details>
<summary><b>🔄 Convert — 9 tools</b></summary>

| Tool | What it does |
| --- | --- |
| PDF → JPG / PNG / WebP | Render pages as images |
| PDF → print images | High-resolution PNGs at print DPI |
| Images → PDF | Combine JPG/PNG/WebP/GIF |
| PDF → text | Extract the real text layer |
| Text → PDF | Typeset plain text into a paginated PDF |
| OCR scanned PDF | Add an invisible, searchable text layer |
| PDF → Markdown | Rebuild headings, lists and paragraphs |

</details>

<details>
<summary><b>⚡ Optimise — 5 tools</b></summary>

| Tool | What it does |
| --- | --- |
| Compress PDF | Rebuild with re-compressed page images |
| Optimise images | Downsample imagery, keep it readable |
| Reduce output size | Smallest result: low resolution, aggressive |
| Optimise structure | Re-save with pdf-lib — no re-rendering, no quality loss |
| Remove metadata | Clear title, author, keywords, producer |

</details>

<details>
<summary><b>🔍 Inspect — 9 tools</b></summary>

| Tool | What it does |
| --- | --- |
| Metadata viewer | Title, author, producer, dates, fingerprints |
| Page counter | Pages, portrait vs landscape |
| File information | Size, pages, dimensions, version |
| Page dimensions | Points, millimetres and pixels per page |
| PDF version | Header version and reader support |
| Password check | Detect encryption and test a password |
| Extract outline | Export bookmarks and table of contents |
| Text extraction | Page range, with or without markers |
| Page screenshot | One page as a high-resolution PNG |

</details>

<details>
<summary><b>✍️ Mark up — 3 tools</b></summary>

| Tool | What it does |
| --- | --- |
| Add watermark | Diagonal, tiled or corner text |
| Add page numbers | Flexible format and starting value |
| Insert signature | Place a signature image or drawing |

</details>

<details>
<summary><b>🔒 Secure — 2 tools</b></summary>

| Tool | What it does |
| --- | --- |
| Protect or unlock PDF | AES-256 password, or remove one you know |
| List form fields | Every AcroForm field: names, types, values |

</details>

<details>
<summary><b>🎧 Audio — 26 tools</b></summary>

| Tool | What it does |
| --- | --- |
| 8D audio maker | Rotating pan + tremolo + room |
| 3D audio effect | HRTF placement, optional orbit |
| Audio panning | Constant-power balance + width |
| Stereo → mono | Sum both channels |
| Mono → stereo | Haas width with side delay |
| Reverb adder | Room / hall / church / studio / plate |
| Echo effect maker | Feedback delay, ping-pong option |
| Bass booster | Low shelf, up to +18 dB |
| Treble booster | High shelf, up to +18 dB |
| Hum remover | 50/60 Hz notches + harmonics |
| De-esser | Compress only the sibilance band |
| Vocal remover | Cancel centre content, keep the bass |
| Karaoke maker | Instrumental + optional room |
| Isolate vocals | Keep only centre content |
| Audio enhancer | Presence + air + glue + harmonics |
| Audio normalizer | Peak to a target, with a ceiling |
| Clipping fixer | Rebuild flattened peaks, then limit |
| Distortion effect | Waveshaper saturation + tone |
| Compressor / limiter | Threshold, ratio, attack, release |
| Audio gate | Envelope gate with hold and release |
| Audio joiner | Many tracks, equal-power crossfades |
| Crossfade maker | Two tracks, adjustable fade |
| Audio looper | Repeat a region in place |
| Beat detector | BPM + beat positions |
| BPM & tempo changer | Time-stretch (pitch kept) or resample |
| Audio spectrum visualizer | Spectrogram from a real FFT |

</details>

---

## 🎚 The audio engine

Audio is decoded with `decodeAudioData`, processed with `OfflineAudioContext` (or plain sample maths
where a node graph would be clumsy), and written back as **16-bit PCM WAV**.

```mermaid
flowchart LR
    F([MP3 · WAV · OGG · M4A · FLAC]) --> D[decodeAudioData]
    D --> B[AudioBuffer<br/>immutable source]
    B --> G{Processor}
    G -->|graph| N[OfflineAudioContext<br/>convolver · panner · compressor<br/>biquad · delay · shaper]
    G -->|samples| S[Plain JS<br/>gate · declip · WSOLA · FFT]
    N --> L[Peak limiter<br/>below 0 dBFS]
    S --> L
    L --> W[WAV encoder<br/>16-bit PCM]
    W --> O([Download + inline player])
```

### Measured, not assumed

Each processor was verified against a test signal (55 Hz bass + 440 Hz centre tone + side content +
a 120 BPM click), measuring the actual audio:

| Check | Result |
| --- | --- |
| Bass booster (+12 dB @ 110 Hz) | 55 Hz energy **×3.06** |
| Vocal remover | 440 Hz centre **−62 %**, 55 Hz bass kept **96 %** |
| Normalizer | peak **exactly −1.0 dBFS** |
| Pan −0.9 | right RMS 0.030 vs left 0.382 |
| Gate at −30 dBFS | noise floor 0.00115 → **0.00000**, tone untouched |
| Beat detector (120 BPM clicks) | **120 BPM**, 7 beats |
| Tempo 1.5× | 4.00 s → **2.67 s** |
| Loop ×2 | 4.00 s → **8.00 s** |
| Join, 1 s crossfade | 4 + 4 − 1 = **7.00 s** |
| Church reverb | 8.20 s (tail added) |

Every output passes through a soft peak limiter, so a gain-adding tool can never hand you a clipped
file — and the result card says when limiting happened.

---

## 📖 The viewer

<div align="center">
<img src="assets/readme/viewer-dark.webp" alt="Dark theme viewer" width="100%">
</div>

### Reading

* **Five layouts** — continuous, single page, horizontal, two-page spread, book mode.
* **Zoom** 25–500 % with `Ctrl`+wheel and pinch anchored on the pointer; fit width, fit page, actual size.
* **Pan** with the hand tool, middle-drag, or `Space`+drag.
* **Search** across the whole document on the real text layer, with match highlighting and a counter.
* **Sidebar** with thumbnails, outline, bookmarks, notes and document info.
* **Themes** — light, dark, sepia, slate and paper backgrounds, plus a dark UI theme.
* **Presentation** and **distraction-free** modes for reading to an audience.

### Annotating

Highlight, underline, strike, pen, marker, eraser, text, sticky notes, rectangles, ellipses, arrows,
lines, images and signatures — with **snapping to text** so highlights follow the real lines, and an
undo/redo history. Marks are stored per document in IndexedDB and exported into a real PDF.

### Smart loading

Scrolling a 400-page document should not melt a phone. The pipeline is deliberately staged:

```mermaid
sequenceDiagram
    participant R as Reader
    participant V as Viewer
    participant Q as Render queue
    participant C as Canvas

    R->>V: flick (many scroll events)
    V->>V: mount visible pages immediately
    V->>Q: thumbnail (220 px) · current page first
    Q->>C: ~5 ms per page
    Note over C: recognisable page + number badge<br/>the whole time you are scrolling
    R->>V: stop
    V->>Q: full render · current, then ±1
    Q->>C: sharp pixels
    V->>C: everything else → thumbnail in place<br/>(~40× less memory, no re-parse)
```

Measured over a 40-frame flick through a 420-page deck:

| frame | visible pages | with pixels | thumbnails | sharp | badges |
| --- | --- | --- | --- | --- | --- |
| f0 | 5 | 5 | 4 | 1 | 5 |
| f10 | 5 | 5 | 5 | 0 | 5 |
| f20 | 4 | 4 | 4 | 0 | 4 |
| f35 | 5 | 5 | 5 | 0 | 5 |
| settled | 5 | 5 | 2 | **3** | 5 |

### Keyboard

| Keys | Action |
| --- | --- |
| `←` `→` `↑` `↓` `PageUp` `PageDown` | Navigate pages |
| `Home` / `End` | First / last page |
| `Ctrl/Cmd`+wheel, pinch | Zoom around the pointer |
| Double-click | Zoom in / back to fit width |
| `Ctrl/Cmd+F` | Search |
| `Ctrl/Cmd+P` | Print |
| `Ctrl/Cmd+S` | Download |
| `Ctrl/Cmd` `+` `-` `0` | Zoom in / out / fit width |
| `Ctrl/Cmd+B` | Sidebar |
| `F` | Fullscreen |
| `R` | Rotate view |
| `Z` | Distraction-free |
| `H` | Hand tool |
| `V S U K P M E T N B O A L G I` | Annotation tools |
| `Ctrl/Cmd+D` / `Del` | Duplicate / delete the selected mark |
| `Esc` | Close dialog, search, presentation or fullscreen |

---

## 🧱 Technology

Every dependency is vendored, pinned and served from the same origin. No CDN, no build step, no
package manager at runtime.

| Layer | Choice | Why |
| --- | --- | --- |
| Markup & styling | HTML5, modern CSS (custom properties, `color-mix`, `dvh`, container queries where useful) | No build step, no CSS-in-JS |
| Application | Vanilla ES modules, ~17.5 k lines | Readable, debuggable, no framework churn |
| PDF rendering | [PDF.js](https://mozilla.github.io/pdf.js/) 3.11.174 | Canvas rendering, real text layer, search, outline |
| PDF editing | [pdf-lib](https://pdf-lib.js.org/) 1.17.1 | Page copy/rotate/crop, watermarks, AcroForm, export |
| Encryption | [qpdf](https://qpdf.readthedocs.io/) (WASM) | Real AES-256, not a fake password prompt |
| OCR | [Tesseract.js](https://tesseract.projectnaptha.com/) 5.1.1 | Fetched on first use, cached after |
| Audio | Web Audio API (`OfflineAudioContext`, `ConvolverNode`, `PannerNode`, `DynamicsCompressorNode`) | Offline rendering, no libraries |
| Storage | IndexedDB + Cache Storage + `localStorage` | Large blobs never touch `localStorage` |
| Offline | Service worker + web app manifest | Installable, works with the network off |

### Size, honestly

| Part | Size |
| --- | --- |
| Application JS | ~912 KB (17,494 lines) |
| CSS | ~148 KB |
| Vendored engines | ~5.7 MB (PDF.js, pdf-lib, qpdf WASM) |
| Icons + README images | ~1.1 MB |
| **Total** | **~8 MB** — a folder you can copy to a USB stick |

The vendored engines are the price of real offline PDF editing. Everything else is small enough to
read in an afternoon.

---

## 🎨 Design system

The interface is built from tokens, not one-off values, so light, dark, sepia, slate and paper themes
are the same layout with different variables.

### Typography

| Role | Stack |
| --- | --- |
| UI & body | `Inter`, `ui-sans-serif`, `-apple-system`, `Segoe UI`, `Roboto`, `Noto Sans`, `sans-serif` |
| Code & numbers | `ui-monospace`, `SF Mono`, `Menlo`, `Consolas`, `Liberation Mono`, `monospace` |

| Token | Size | Used for |
| --- | --- | --- |
| `--fs-2xs` | 10.5 px | Eyebrows, badges, meta rows |
| `--fs-xs` | 12.5 px | Labels, table cells, tool descriptions |
| `--fs-sm` | 14 px | Body copy, buttons, form fields |
| `--fs-md` | 16 px | Lede paragraphs, card titles |
| `--fs-lg` | 21 px | Section headings |
| Display | `clamp(28px, 5vw, 44px)` | Page titles, hero |

Numbers are always `tabular-nums` so counters, page numbers and timers do not jitter as they change.

### Space, radius, motion

* **Spacing** on a 4 px scale (`--sp-1` … `--sp-16`) — nothing is hand-tuned per component.
* **Radii** `--r-sm` 8 px, `--r-md` 12 px, `--r-lg` 16 px, `--r-pill` for chips and controls.
* **Motion** short and functional: `--dur-2` 180 ms, `--dur-3` 240 ms, `--ease-out` for entrances.
  Every transition is disabled under `prefers-reduced-motion: reduce`.
* **Glass** appears only where a surface floats over content (toolbar menus, the GuidedPath player,
  the recorder bar) — never on the document itself.

### Colour

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#fcfcfd` | `#0e0e13` |
| Elevated surface | `#ffffff` | `#16161d` |
| Text | `#14141c` | `#ececf1` |
| Muted text | `#5c5c6e` | `#a3a3b8` |
| Brand | `#6d4aff` | `#8b6bff` |
| Workspace | warm grey | near-black |

The document area keeps a neutral backdrop in every theme, because a PDF page should look like paper,
not like part of the UI.

---

## 🏗 Architecture

No framework, no build step, no runtime dependencies. Thirteen HTML pages share one design system and
one set of engines.

```mermaid
flowchart TB
    subgraph UI["Presentation"]
        direction LR
        H[index.html]
        VW[viewer.html]
        TL[tools.html]
        GP[guidedpath.html]
        ED[editor.html]
        EM[embed.html]
        LB[library.html]
    end

    subgraph CORE["Shared core"]
        direction LR
        SHELL[shell · theme · state]
        UIKIT[ui primitives · icons · toasts]
        ROUTE[page modules]
    end

    subgraph ENGINES["Engines"]
        direction LR
        PDFJS[PDF.js 3.11<br/>render · text · search]
        PDFLIB[pdf-lib 1.17<br/>edit · forms · export]
        QPDF[qpdf WASM<br/>AES-256]
        TESS[Tesseract<br/>OCR]
        WA[Web Audio<br/>DSP]
    end

    subgraph DATA["Local data"]
        direction LR
        IDB[(IndexedDB<br/>documents · tours<br/>annotations)]
        CACHE[(Cache Storage<br/>app shell)]
        LS[(localStorage<br/>preferences)]
    end

    UI --> CORE --> ENGINES
    CORE --> DATA
    ENGINES --> DATA
```

### Module map

| Folder | Responsibility |
| --- | --- |
| `js/pages/` | One module per page — the only place that knows about a specific screen |
| `js/viewer/` | PDF engine, renderer, viewer, search, thumbnails, annotations, forms, signatures, toolbar, keyboard |
| `js/guidedpath/` | Tour model, coordinates, storage, `.lumatour` format, studio, player, narration, spotlight, quiz |
| `js/audio/` | WAV codec, OfflineAudioContext graph, sample-domain DSP |
| `js/tools/` | The 65 tool definitions and their implementations |
| `js/editor/` | Document model, page organiser, overlays, export |
| `js/embed/` | URL config, `postMessage` API, messaging |
| `js/storage/` | IndexedDB wrapper, library, history, caches |
| `js/pwa/` | Install prompt, update flow |
| `js/performance/` | Device detection, adaptive rendering, render queue + memory |
| `js/ui/` | Icons, primitives, the join prompt |
| `js/utils/` | DOM, files, URLs, zip, marks, security helpers |

### Data flow of one action

```mermaid
sequenceDiagram
    participant U as You
    participant P as Page module
    participant T as Tool / engine
    participant S as Storage

    U->>P: pick a file, press Run
    P->>P: validate type + size
    P->>T: process (no network)
    T-->>P: Blob + summary
    P-->>U: inline preview + download
    P->>S: remember the result (optional)
    Note over P,S: nothing leaves the tab at any point
```

---

## ⚡ Performance

The target device is a **3 GB RAM phone**, not a laptop.

| Technique | Why it matters |
| --- | --- |
| **Inlined CSS** | Zero render-blocking stylesheet round trips — generated by `scripts/inline-critical.mjs` |
| **Preview then sharp** | First paint from a cheap render, then a full-quality pass |
| **Thumbnails while scrolling** | A page shape and its number in ~5 ms instead of a white box |
| **Current-page priority** | The queue is front-loaded with the page you are on |
| **Thumbnail downgrade** | Old pages shrink in place — ~40× less memory, no re-parse |
| **Unmount far pages** | A 420-page deck keeps ~20 page nodes, not 420 |
| **Lazy pdf-lib** | 525 KB only loads when you edit, fill a form or export |
| **Deferred metadata** | Thumbnails, outline, forms and info wait for the first page |
| **Mobile pixel caps** | 1.5× DPR and a 3 MP/page budget on phones |
| **Interaction priority** | Long renders are dropped or deferred behind a tap (INP) |
| **Idle service worker** | Registration happens after first paint |

Homepage, measured with Lighthouse throttling (Slow 4G + 4× CPU, cold cache):

| Metric | Before | Now |
| --- | --- | --- |
| LCP | 1,876 ms | **1,120 ms** |
| JS requests | 31 | **17** |
| Tap → paint | — | **74 ms** |

Open the `luma:*` performance marks in DevTools to see where time goes on *your* device.

---

## 📱 PWA & offline

Installable, offline-capable, and honest about updates.

```mermaid
stateDiagram-v2
    [*] --> Install: first visit
    Install --> CacheShell: service worker installs
    CacheShell --> Ready: core cached (~150 KB)
    Ready --> WarmExtra: idle
    WarmExtra --> Ready
    Ready --> Offline: network lost
    Offline --> Ready: back online
    Ready --> Update: new version found
    Update --> Ready: "Reload to update" (skipWaiting)
```

* **Manifest** — standalone display, window-controls-overlay, four app shortcuts (Viewer, GuidedPath,
  Tools, Contact), `file_handlers` for `.pdf`, `launch_handler` to focus an existing window.
* **Service worker** — core shell precached on install, everything else warmed quietly; navigation
  preload for a faster first paint; `staleWhileRevalidate` for assets, `cacheFirst` for the vendored
  engines, `networkFirst` for pages with an offline fallback.
* **Update flow** — a toast appears when a new build is ready, and only reloads when you ask.
* **Offline verified** — with the network disabled, `tools.html` still loads from cache and renders
  the full 65-tool grid.

---

## 🗄 Storage & data model

Everything lives on your device. There is no sync, no cloud, no account.

```mermaid
erDiagram
    DOCUMENT ||--o{ ANNOTATION : "has"
    DOCUMENT ||--o{ BOOKMARK : "has"
    DOCUMENT ||--o| READING : "position"
    DOCUMENT ||--o{ TOUR : "is the subject of"
    TOUR ||--o{ STEP : "contains"
    TOUR ||--o{ ASSET : "owns"
    STEP ||--o| ASSET : "narration"

    DOCUMENT {
        string id PK
        string name
        blob pdf
        int pageCount
        int lastOpened
    }
    TOUR {
        string id PK
        string title
        string docId FK
        string docFingerprint
        int pageCount
        int updatedAt
    }
    STEP {
        string id PK
        string type
        int page
        json zoom
        json spotlight
        json quiz
        json narration
    }
    ASSET {
        string id PK
        string tourId FK
        string kind
        blob data
        int duration
    }
    ANNOTATION {
        string docKey PK
        json items
    }
```

| Store | Contents |
| --- | --- |
| `documents` | Saved PDFs (Blob) + metadata |
| `annotations` | Marks per document key |
| `bookmarks`, `reading` | Outline bookmarks, last position |
| `tours` | GuidedPath tours with their steps |
| `tourAssets` | Narration audio and thumbnails |
| `settings` | Preferences |
| Cache Storage | The app shell for offline use |

Nothing large ever goes into `localStorage` — that is reserved for a handful of preferences.

---

## 🔌 Embedding & JavaScript API

One iframe, no SDK, no key. **40 URL parameters** and a request/response API.

```html
<iframe src="embed.html?file=https://example.com/report.pdf&accent=%23e11d48&brand=Acme&responsive=1"
        width="100%" height="640" style="border:0;border-radius:12px"
        loading="lazy" title="Report"></iframe>
```

| Feature | Parameter |
| --- | --- |
| **Cover card** — nothing downloads until the reader clicks | `poster=1&title=Annual%20report` |
| **Page range** — preview five pages of a paid document | `pages=1-5` |
| **Your brand** | `accent=#e11d48&brand=Acme&brandUrl=…&logo=…` |
| **Watermark** | `watermark=Sample&watermarkPos=tiled&watermarkOpacity=0.3` |
| **Responsive height** — the iframe fits the page | `responsive=1` |
| **Shareable page** — the URL remembers where you are | `sync=1` |
| **Locked to your site** — only your origin may command it | `parent=https://your-site.example` |

```js
import { createLumaBridge } from './js/embed/api.js';

const luma = createLumaBridge(document.querySelector('iframe'), { origin: 'https://your-site.example' });

luma.on('luma:selection', ({ text, page }) => { quote.value = text; });   // "quote this"
luma.on('luma:height', ({ height }) => { frame.height = height; });      // responsive
luma.on('luma:pageChanged', ({ shownPage, shownTotal }) => setProgress(shownPage / shownTotal));

await luma.setPage(4);
const shot = await luma.snapshot(4);          // { dataUrl, width, height } — sharp, on demand
const text = await luma.getPageText(4);       // extracted text
await luma.scrollToText('indemnity clause');  // scrolls and highlights the phrase
```

Commands carry an `id`; replies echo it, so concurrent calls cannot be crossed. Every call
returns a promise that rejects with a readable message if the embed does not answer.
Full reference: **[`docs/EMBEDDING.md`](docs/EMBEDDING.md)** · **[`docs/API.md`](docs/API.md)**.

---

## 🚀 Quick start

```bash
# any static server works — there is no build step
python3 -m http.server 8080
#   or:  npx serve .      or:  php -S localhost:8080
```

Then open **http://localhost:8080/** and drop a PDF on the page.

Deep links:

```text
viewer.html?file=/docs/report.pdf
viewer.html?doc=<library-id>
viewer.html?studio=<tour-id>          # record / edit a GuidedPath
viewer.html?play=<tour-id>            # present a GuidedPath
tools.html#merge                      # straight to a tool
guidedpath.html                       # the tour library
```

### Deploy

Copy the folder to **Cloudflare Pages, Netlify, Vercel, GitHub Pages, Firebase Hosting, S3, Apache
or Nginx**. Ready-made configs live in `deployment/`. There is nothing to compile and nothing to
configure — the only server requirements are HTTPS (for the service worker) and correct MIME types.

### Development scripts

| Command | What it does |
| --- | --- |
| `node scripts/inline-critical.mjs` | Re-inline `css/` into every page (run after editing CSS) |
| Bump `APP.version` in `js/config.js` | Updates the footer stamp; keep `ASSET_V` in step |

---

## 🗂 Project structure

```text
luma-pdf/
├── index.html                  home
├── viewer.html                 reader + annotations + GuidedPath studio/player
├── tools.html                  65 tools
├── guidedpath.html             tour library
├── editor.html                 page organiser + overlays
├── embed.html                  embeddable viewer
├── embed-generator.html        embed builder
├── library.html                local document library
├── docs.html                   developer documentation
├── contact.html                GitHub · Telegram · feedback
├── settings.html  about.html  offline.html
├── manifest.json  sw.js  favicon.svg  LICENSE  CHANGELOG.md
│
├── assets/
│   ├── icons/                  app icons (192, 512, maskable)
│   └── readme/                 screenshots + banner used by this file
│
├── css/
│   ├── tokens.css  reset.css  themes.css  main.css  layout.css
│   ├── viewer.css  toolbar.css  sidebar.css  annotations.css
│   ├── homepage.css  tools.css  editor.css  embed.css
│   ├── guidedpath.css  contact.css  animations.css  responsive.css
│
├── js/
│   ├── app.js  shell.js  config.js  state.js  theme.js
│   ├── pages/                  one module per page
│   ├── viewer/                 pdf-engine · renderer · viewer · search
│   │                           thumbnails · annotations · forms · signatures
│   │                           toolbar · keyboard · navigation
│   ├── guidedpath/             model · coords · storage · lumatour · studio
│   │                           player · narration · spotlight · quiz · manager
│   ├── audio/                  wav (codec) · graph (nodes) · dsp (samples)
│   ├── tools/                  catalog + 39 PDF tools + audio.js (26 tools)
│   ├── editor/                 document-editor · page-editor · export · overlays
│   ├── embed/                  config · messaging · api
│   ├── storage/                database · library · history · cache
│   ├── pwa/                    install · updates
│   ├── performance/            device-detection · adaptive-rendering · memory-manager
│   ├── ui/                     icons · primitives · join prompt
│   └── utils/                  dom · files · urls · zip · marks · security · a11y
│
├── vendor/                     pdfjs/ · pdf-lib/ · qpdf/   (pinned, unmodified)
├── docs/                       API · EMBEDDING · DEPLOYMENT · SECURITY · CORS
│                               PERFORMANCE · TESTING · OCR
├── deployment/                 netlify.toml · vercel.json · _headers · apache · nginx
└── scripts/                    inline-critical.mjs
```

---

## 🌐 Browser support

| Browser | Viewer | Tools | GuidedPath | PWA |
| --- | --- | --- | --- | --- |
| Chrome / Edge (recent) | ✅ | ✅ | ✅ incl. narration | ✅ installable |
| Firefox (recent) | ✅ | ✅ | ✅ (narration depends on codec support) | ✅ |
| Safari 16.4+ | ✅ | ✅ | ✅ (narration via `audio/mp4`) | ✅ add to Home Screen |
| Mobile Chrome / Safari | ✅ | ✅ | ✅ | ✅ |
| Any modern browser, no JS | — | — | — | Static pages still render |

No polyfills are shipped. If a browser cannot do something (fullscreen on iOS, for example), the UI
says so rather than failing silently.

---

## ♿ Accessibility

* Full keyboard operation, with a documented shortcut map and `Esc` to leave any mode.
* Visible focus rings everywhere, `aria-live` regions for results and toasts.
* Semantic landmarks (`header`, `nav`, `main`, `footer`), labelled controls, skip links.
* Screen-reader labels on icon-only buttons; page regions announced by number.
* `prefers-reduced-motion` respected — shimmer, spotlight and slide transitions switch off.
* `prefers-color-scheme` respected on first visit; themes can be pinned in Settings.
* Touch targets sized for thumbs; safe-area insets on notched devices.

---

## 🔐 Privacy & security

* **No uploads.** Files are decoded in memory. There is no endpoint to send them to.
* **No accounts, no analytics, no telemetry, no third-party requests.** The only outbound requests are
  the PDFs you ask for, plus the OCR engine on first use (and never again once cached).
* **PDF JavaScript never runs** — `isEvalSupported: false`.
* **Remote PDFs are fetched directly** from their host; Luma ships no CORS proxy and will not pretend
  a blocked fetch is a broken file.
* **Imported tours are untrusted input** — path traversal, entry counts, MIME types, sizes and step
  schemas are all validated before anything is stored.
* **Local data is yours** — delete individual documents, tours or the whole library from Settings.

---

## ⚠️ Known limitations

Honest, because the alternative is a support thread.

* Encrypted PDFs can be **read** with a password, but the editing tools refuse them.
* Re-saving a **signed** PDF invalidates its signature.
* **Compression** re-renders pages as images, so text stops being selectable afterwards.
* **OCR** fetches its engine on first use; without a network it cannot run, and handwriting is poor.
* **Password recovery is impossible** — the encryption is real.
* Very large documents are bounded by browser memory, not by the app.
* A drawn signature is an image, **not** a cryptographic signature.
* On a cold first load, the very first fast flick can show skeletons (with page numbers) before
  thumbnails catch up.

---

## 🗺 Roadmap

- [ ] Text-based PDF editing (rewrite an existing paragraph, not an overlay)
- [ ] Side-by-side document comparison
- [ ] GuidedPath branching (choose your own path through a tour)
- [ ] Animated spectrum video export
- [ ] Optional local-only sync between two tabs via `BroadcastChannel`

---

## 🤝 Contributing

Issues and pull requests are welcome — small, focused ones especially.

1. **Found a bug?** Include the browser and device, what you did, what you expected, and (if you can)
   a PDF that reproduces it. Open the console and copy any red text.
2. **Fixing code?** Keep it dependency-free and in the existing style: ES modules, no framework, no
   build step. Run `node scripts/inline-critical.mjs` if you touched `css/`.
3. **Adding a tool?** Add a definition to `js/tools/catalog.js` (or `js/tools/audio.js`), implement
   `run({ files, values, progress })` returning `{ blob, filename, summary, details, preview }`, and
   test it against a real file.

Please don't send confidential documents. Redact first — a redacted copy is almost always enough to
reproduce a bug.

---

## 📜 Credits & licence

**Application code, design system and every module here are original work**, released under the
[MIT licence](LICENSE).

Standing on the shoulders of:

| Project | Licence | Used for |
| --- | --- | --- |
| [PDF.js](https://mozilla.github.io/pdf.js/) 3.11.174 | Apache-2.0 | Rendering, text layer, search, outline |
| [pdf-lib](https://pdf-lib.js.org/) 1.17.1 | MIT | Page surgery, watermarks, form filling, export |
| [qpdf](https://qpdf.readthedocs.io/) (WASM) | Apache-2.0 | AES-256 encryption and decryption |
| [Tesseract.js](https://tesseract.projectnaptha.com/) 5.1.1 | Apache-2.0 | OCR (fetched on first use) |

Vendored copies live in `vendor/`, are pinned, unmodified, and served from the same origin — so the
app works offline and never calls a CDN.

---

<div align="center">

### Built by one person, in the open

If Luma PDF saved you a subscription, a upload, or an afternoon:
**[join the Telegram channel](https://t.me/Process_killed)** for fixes and new tools as they land,
or **[follow on GitHub](https://github.com/process-killed)** and open an issue.

<br>

<a href="https://t.me/Process_killed"><img src="https://img.shields.io/badge/Join-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white" alt="Join Telegram"></a>
<a href="https://github.com/process-killed"><img src="https://img.shields.io/badge/Follow-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="Follow on GitHub"></a>

<br><br>

<sub><b>Luma PDF v1.10.0</b> · build 2026-12-19 · static files · no backend · no account · no uploads</sub>

<br>

<img src="assets/icons/icon-192.png" alt="Luma PDF" width="56">

</div>
