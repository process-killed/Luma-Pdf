# Changelog

## v1.12.0 — docs worth reading, and a UI that holds up on every screen

### Developer docs

The documentation page grew from 18 sections to **27**, with a filter box, scroll-spy, and:

* **Architecture** — a hand-drawn SVG layer diagram plus the four steps of a page render.
* **Project map** — every folder, what it is responsible for, and its key exports.
* **Cover & page ranges** — the new embed behaviour, including how relative page numbers work.
* **Branding** — accent, brand, logo and watermark, with the accepted values.
* **Viewer internals** — the `window.LumaPDF` surface and the viewer's event names.
* **Data model** — the seven IndexedDB stores and their keys.
* **Adding a tool** — the full contract with a working example.
* **Theming tokens** — colour, type, space, radius and motion, plus how to add a theme.
* **Keyboard map** — every shortcut in one table.
* **Troubleshooting** — seven accordions for the questions that actually come up.
* **Release highlights** — the version timeline.

### Fixed for real screens

| Problem | Cause | Fix |
| --- | --- | --- |
| Header overflowed between 768 and 1024 px | The nav was only hidden below 640 px while the hamburger was always visible | Nav hides at ≤1024 px, hamburger only shows there |
| Hamburger visible on desktop | No display rule existed at all | `.nav-mobile-toggle { display: none }` by default |
| Footer links and preset chips were 26–27 px tall on touch | No touch sizing | 32 px minimum on touch and narrow screens |
| Jumping 40 pages took ~1.5 s of scrolling | `goToPage` always animated | Jumps longer than three viewports are instant |

### Verified

An automated audit across **ten viewport widths** (320 → 1920) and twelve pages: no horizontal
overflow anywhere, no console errors, and the only remaining "small targets" are inline links inside
paragraphs, which WCAG explicitly exempts.

Viewer stress test — 15 scenarios: rapid zoom ×8, all five layouts, rotate ×4, search + navigate,
resize during use, jump to end, jump to start — **0 failures**, 0 console errors.


## v1.11.0 — a much more capable embed

The embed endpoint grew from "show a PDF" into a small integration surface: it can wait for
consent, show only part of a document, wear your brand, tell the host page how tall it is,
and answer questions about what it is showing.

### New URL parameters

| Parameter | What it does |
| --- | --- |
| `poster` / `lazy` | Cover card with an **Open document** button — nothing downloads until the reader asks |
| `title`, `posterText` | Cover title and subtitle |
| `pages=3-7` / `1,4,9-12` | Restrict the embed to a page range; navigation clamps and the counter shows relative numbers |
| `accent=#e11d48` | Recolours active controls, the progress bar and highlights |
| `brand`, `brandUrl`, `logo` | Your name, link and logo instead of the Luma mark |
| `watermarkOpacity`, `watermarkPos` | Control the watermark: `diagonal`, `tiled` or `corner` |
| `responsive=1` | Posts `luma:height` so the host can size the iframe exactly |
| `sync=1` | Writes `#page=N` to the URL so a page can be shared |
| `parent=https://site.example` | Only that origin may command the viewer |

Only hex colours and `http(s)` URLs are accepted; anything else is dropped before it reaches
the DOM or CSS.

### API v2

* Requests carry an `id` and responses echo it, so concurrent commands can no longer be mixed up.
* New commands: `load`, `getState`, `setPageMode`, `rotate`, `setBackground`, `setAccent`,
  `getMatches`, `nextMatch`, `previousMatch`, `clearSearch`, `getPageText`, `scrollToText`,
  `highlightRange`, `snapshot`, `getAnnotations`, `clearAnnotations`.
* `snapshot` renders the requested page sharp on demand (it holds the "keep the current page
  sharp" policy while it works) and returns a PNG data URL.
* New events: `luma:poster`, `luma:loadRequested`, `luma:selection`, `luma:height`,
  `luma:modeChanged`.

### Generator

* Every new parameter has a control, grouped under **Loading**, **Integration** and
  **Branding**.
* The accent has a colour picker with a hex field and a reset.
* Three new presets: **Preview cover**, **Branded**, **Guided tour**.

### Fixed while building this

* `loadDocument` declared a local `shownPages` that shadowed the helper of the same name, so a
  ranged embed failed with "shownPages is not a function".
* Page counters showed absolute numbers in a ranged embed; they now show the relative position
  ("2 / 5") and the document subtitle says how many pages are included.
* A custom `brand` was ignored when `hideLogo=1`; the brand element is now created whenever a
  brand is set.

### Verified

* Poster: nothing loads until **Open document**; the file size comes from a `HEAD` request.
* Range `pages=3-5&page=4`: opens at "2 / 3", four "next" clicks clamp at "3 / 3".
* Branding: `accent` applies (`#e11d48`), brand text renders, tiled watermark draws 9 marks at
  30 %.
* API: `getState`, `setPage`, `getPageText` (1,722 chars), `search` (216 matches),
  `snapshot` (765 px wide PNG), `scrollToText`, `setPageMode`, `setAccent`,
  `getDocumentInfo`, `getAnnotations` — all answered; `luma:height` reported 406 then 1177 px.
* Six legacy parameter combinations still behave exactly as before.


## v1.10.1 — a proper README

Documentation-only release, plus one small UX fix found while shooting the screenshots.

* **New `README.md`** (1,000+ lines): a rendered banner, real screenshots of every surface
  (light, dark, mobile), seven Mermaid diagrams (tour lifecycle, render pipeline, architecture,
  data model, PWA states), the full 65-tool catalogue in collapsible sections, measured
  performance and audio numbers, the `.lumatour` package spec, embedding examples, the design
  system (fonts, spacing, colour tokens), and honest limitations.
* **`assets/readme/`** — banner + ten optimised WebP screenshots (~540 KB total).
* **Studio**: closing the step inspector no longer pops a "Step updated" toast on every edit — the
  timeline already shows the change.


## v1.10.0 — smart loading: find the page you want while flicking

### The problem

Scrolling fast left the reader looking at empty boxes: nothing told them *which* page they
were passing. Two causes.

1. A wheel event **cleared the render queue** (an INP safeguard), so during a flick every
   preview was cancelled the moment it was queued.
2. Pages were only mounted when a render reached them, and renders waited 110 ms for the
   interaction to finish — so the page under the reader had no node at all for the length of
   the flick.

### What it does now

* **Thumbnails while scrolling.** Every visible page gets a 220 px-wide render — a few
  milliseconds each — so the page shape and layout are recognisable at a glance.
* **A page-number badge** on every page that is not sharp yet (thumbnail or skeleton), so the
  number is always readable while flicking.
* **Instant mounting.** The pages in view get their DOM node synchronously on the frame they
  become visible; the pixels follow immediately after.
* **Queue pruning.** Thumbnail jobs for pages already scrolled past are dropped, so the pages
  actually on screen always win.
* **Focus on the page you are on.** The current page and its immediate neighbours stay sharp;
  everything else is downgraded to a thumbnail *in place* (the big bitmap is redrawn into a
  small canvas — no re-parse, no layout change, ~40× less memory).

### Measured

A 40-frame flick through a 420-page deck at 390×844, sampling every fifth frame:

| frame | visible pages | with pixels | thumbnails | full | badges |
| --- | --- | --- | --- | --- | --- |
| f0 | 5 | 5 | 4 | 1 | 5 |
| f10 | 5 | 5 | 5 | 0 | 5 |
| f20 | 4 | 4 | 4 | 0 | 4 |
| f35 | 5 | 5 | 5 | 0 | 5 |
| settled | 5 | 5 | 2 | **3** (current ±1) | 5 |

Before: 0 of the visible pages had any pixels during the flick.

### Notes

* Zoom still uses the sharper `preview` pass (0.55 DPR) because a zoomed page needs detail,
  not just shape.
* Thumbnails skip the interaction delay; full renders keep it, so taps stay responsive.


## v1.9.0 — blank pages fixed, a stronger PWA, and a Telegram welcome

### Fixed: pages turning blank

The most serious bug since v1.5. The page shimmer overlay (`.page-wrap.is-loading::after`) is a
pseudo-element, so it paints **on top of the canvas**. Since the viewer started mounting pages
with `is-loading`, and a successful render never removed that class, every page that had been
mounted kept a pale gradient sheet over its content — it looked exactly like a blank page. It
appeared "sometimes" because it only showed once the overlay was in place: scrolling one page
(the neighbour mounts fresh) or zooming (every visible page re-mounts) made it obvious.

* A finished render now removes both `is-loading` and `is-empty`.
* The shimmer is scoped with `:not(.rendered)`, so it can never cover a page that has pixels.
* Releasing a page from the cache puts it back into the skeleton state instead of leaving a
  white rectangle.

Verified with `elementFromPoint` on the visible pages after a scroll, after a zoom to 160 %
and after zooming back: every page reports `page-wrap rendered`, no shimmer, and the annotation
layer (not an overlay) is what sits on top.

### Added: a one-time Telegram welcome

* Shown **once per browser**, on content pages only — never in the viewer, editor or embeds.
* **Join the Telegram channel** is the primary button (`t.me/Process_killed`), **Follow on GitHub**
  secondary (`github.com/process-killed`), and **Continue to Luma PDF →** is always visible and
  focused first, so nobody is trapped. `Escape` continues.
* The choice is remembered forever; afterwards only the quiet two-week card can appear.
* Focus is trapped inside the dialog, the page behind it cannot scroll, and the whole thing
  respects `prefers-reduced-motion`.

### PWA

* **Manifest**: four app shortcuts (Viewer, GuidedPath, Tools, Contact) with icons,
  `launch_handler` (focus the existing window instead of opening a second one), `handle_links`
  and the existing PDF `file_handlers`.
* **Service worker**: navigation preload enabled (the page request starts while the worker boots,
  so first paint is faster), a `PING` message for diagnostics, and `skipWaiting` already wired to
  the update toast.
* Verified offline: with the network disabled, `tools.html` still loads from cache and renders
  the full tool grid.


## v1.8.0 — contact page, community links, and a stability pass

### Added

* **Contact page** (`contact.html`) — GitHub and Telegram in one place, plus what a useful bug
  report looks like. Linked from the main navigation and the footer.
  * Telegram: `t.me/Process_killed`
  * GitHub: `github.com/process-killed`
* **A gentle "stay in touch" card** — bottom-left, never modal, never blocking:
  * appears at most **once every 14 days**, and only after you have used the app (45 s on a
    first visit, 8 s on a return visit);
  * **Not now** snoozes it for two weeks, **Don't show this again** removes it permanently;
  * `Escape` dismisses it; it never appears in the viewer, editor or embeds;
  * every link opens in a new tab with `rel="noopener noreferrer"`.
* **Footer community column** with the same two links, so they are always one click away
  without interrupting anything.

### Stability

| Fix | Detail |
| --- | --- |
| Local file opens could silently do nothing | The new stale-open guard used `++S.openToken`, which is `NaN` on first use — and `NaN !== NaN`, so **every** open was treated as stale. Initialised properly; two quick file picks now load the second file cleanly |
| A failed page render stayed blank forever | One quiet retry after 320 ms before the page is marked as failed |
| Unexpected errors were silent | A global handler turns uncaught errors and unhandled rejections into a readable message instead of a dead button (noise such as `ResizeObserver loop` and aborted renders is filtered out) |
| A full disk lost annotations silently | Quota failures now say so and suggest exporting |
| Stale document loads could overwrite a newer one | Each open is tagged; only the newest is allowed to finish |

### Also fixed

* Homepage still said “Thirty-nine PDF utilities” — now “Sixty-five tools, zero uploads”.

### Verified

* Contact links exact on desktop, tablet and phone (`t.me/Process_killed`, `github.com/process-killed`).
* Nudge: appears once, non-modal (`role="complementary"`, no `aria-modal`), snoozes 14 days,
  “Don't show again” is permanent, `Escape` closes it, and it never renders on
  `viewer.html`, `editor.html` or `embed.html`.
* Damaged PDF → “This document could not be opened — This file is not a valid PDF, or it is damaged.”
* Two rapid file picks → the second document opens.
* Simulated runtime error → “Something went wrong. Your file is safe.”
* All 10 pages clean at 1440×900, 1024×768 and 390×844; no console errors, no overflow, no
  missing files. Existing features (65 tools, forms, editor, embed, annotations, audio,
  GuidedPath) all still pass.


## v1.7.0 — GuidedPath: turn a PDF into a guided journey

A new first-class feature: record a walkthrough of a document — pages, zooms, spotlights,
explanations, quizzes, checkpoints and your own voice — then play it back cinematically or
share it as a single `.lumatour` file. Everything runs in the tab.

### Added

* **Dashboard** (`guidedpath.html`) — create a tour from a PDF, import a `.lumatour`, search,
  sort, rename, duplicate, export and delete tours, with thumbnails, step counts, durations,
  last-edited dates and storage usage.
* **Creation workspace** — `viewer.html?studio=<tourId>` adds a floating recorder
  (record / pause / stop / undo / redo / add step / preview / save), a timeline editor with
  drag-reorder, duplicate, delete and per-step preview, and a step inspector.
* **Nine step types** — page navigation, spotlight (multiple regions, opacity, border,
  animation), smart zoom, rich-text explanation, voice narration, image/diagram focus,
  checkpoint, quiz (multiple choice, true/false, short answer with scoring) and external
  resource (http/https only, never auto-loaded).
* **Player** — `viewer.html?play=<tourId>`: previous/next, play/pause, restart, playback speed,
  progress bar, step counter, captions, narration volume, fullscreen, exit. One timer and one
  narration element, so steps can never overlap; leaving cancels every pending transition.
* **Recording that captures meaning, not movement** — page changes are debounced, zooms are
  only recorded above 115 % and de-duplicated, and a highlight becomes a spotlight step.
* **`.lumatour` packages** — ZIP with a versioned manifest, thumbnail, narration assets and
  document metadata. The PDF is never included; tours reattach by fingerprint.
* **Normalised coordinates everywhere** — `x/y/w/h/r` between 0 and 1 of the page box, so a
  step recorded on a phone lands correctly on a desktop monitor (verified identical at
  1280×900 and 390×844).
* **IndexedDB storage** — new `tours` and `tourAssets` stores (database v2, upgraded in place),
  storage usage display, quota handling, orphaned-asset pruning.

### Fixed during the build

* **`scripts/inline-critical.mjs` destroyed stylesheets.** Adding a `<link>` to a page that
  already had an inlined block replaced the whole block with just the new sheet — which
  stripped `viewer.html` of every style. The script now merges the recorded list with any new
  links; the viewer was restored and all 12 pages verified.
* **`frameForRegion` scrolled to the wrong place** — it mixed `offsetTop` with scroll maths.
  Both axes now use the same rect-based calculation.
* **Fingerprint instability** — mixing the page count into the digest made the same file hash
  differently at different times, so imported tours could not find their PDF. The digest is
  now `SHA-256(size | head 64 KiB | tail 64 KiB)`.
* **Imported tours did not remember their document** — the resolved `docId` is now saved, so a
  re-imported tour opens straight away instead of asking for the PDF again.

### Verified

* Record → 2 steps captured (page + zoom) from a real scroll/zoom session.
* Add step → quiz inspector with every field; save → 3 steps persisted with page count and fingerprint.
* Play → step counter, page changes, zoom, spotlight, explanation panel, quiz scoring
  ("Correct — H2O is water."), finish card, exit back to the dashboard.
* Spotlight geometry identical across viewports (0.25 / 0.4 / 0.5 / 0.2 in both cases).
* Export → 2.8 KB package with narration → import → 3 steps and the audio restored.
* Wrong PDF rejected with a clear message; a corrupt file rejected as "not a valid .lumatour package".
* Existing features unchanged: 65 tools, forms (9 → 8 applied → flattened), editor export,
  embed messaging, mobile menu, annotations across remounts, 26 audio tools.


## v1.6.0 — 26 audio tools, in the tab, under a new Audio category

Everything is decoded with `decodeAudioData`, processed with the Web Audio API
(`OfflineAudioContext`, `ConvolverNode`, `PannerNode`, `DynamicsCompressorNode`, `BiquadFilterNode`)
or in plain JS, and written back as 16-bit PCM WAV. No upload, no worker farm, no backend.

### Spatial & stereo

| Tool | What it does |
| --- | --- |
| 8D audio maker | Rotating pan with a slow tremolo and optional room |
| 3D audio effect | HRTF placement by direction and distance, with an orbit option |
| Audio panning | Constant-power balance plus stereo width |
| Stereo to mono | Sums both channels |
| Mono to stereo | Haas-style width with adjustable side delay |

### Reverb & delay

| Tool | What it does |
| --- | --- |
| Reverb adder | Convolution reverb with synthesised room/hall/church/studio/plate impulse responses |
| Echo effect maker | Feedback delay, optional ping-pong, tone-damped repeats |

### Tone

| Tool | What it does |
| --- | --- |
| Bass booster | Low shelf, up to +18 dB |
| Treble booster | High shelf, up to +18 dB |
| Hum remover | Notch at 50/60 Hz plus up to 8 harmonics, optional rumble cut |
| De-esser | Compresses only the 3.5–10 kHz sibilance band and recombines |

### Vocals

| Tool | What it does |
| --- | --- |
| Vocal remover | Cancels centre content, keeps a low-passed bass bed |
| Karaoke maker | Vocal removal plus optional room and normalisation |
| Isolate vocals | Keeps only centre content |

### Enhancement & repair

| Tool | What it does |
| --- | --- |
| Audio enhancer | Presence + air + glue compression + a little harmonic drive |
| Audio normalizer | Peak to a target dBFS with a safety ceiling |
| Clipping fixer | Rebuilds flattened peaks, then limits |
| Distortion effect | Waveshaper saturation with a tone control |
| Compressor / limiter | Threshold, ratio, attack, release, make-up gain |
| Audio gate | Envelope gate with hold and release |

### Creative

| Tool | What it does |
| --- | --- |
| Audio joiner with crossfade | Any number of tracks, equal-power crossfades |
| Crossfade maker | Two tracks, adjustable fade |
| Audio looper | Repeats a region in place |
| Beat detector | Onset flux + normalised autocorrelation, reports BPM and beat times |
| BPM & tempo changer | WSOLA time-stretch (pitch kept) or resample (pitch shifts) |
| Audio spectrum visualizer | Spectrogram PNG from a real radix-2 FFT |

### Engineering notes

* `js/audio/wav.js` — decode, WAV encode, peak/RMS/normalise and a soft limiter.
* `js/audio/graph.js` — OfflineAudioContext effects; the source buffer is never mutated.
* `js/audio/dsp.js` — channel maths, gating, de-clipping, WSOLA, loops, crossfades, beat
  detection and the FFT spectrogram.
* `js/tools/audio.js` — the 26 tool definitions and their parameters.
* Every output is peak-limited below 0 dBFS, so a gain-adding tool can never hand you a
  clipped file. The result card reports the real peak and says when limiting happened.
* The tools page accepts audio files and shows an inline player for the result.

### Verified with measured audio, not just "it ran"

* Bass booster: 55 Hz energy ×3.0.
* Vocal remover: 440 Hz centre tone −62 %, 55 Hz bass kept at 96 %.
* Normalizer: peak exactly −1.0 dBFS.
* Pan −0.9: right channel RMS 0.030 vs left 0.382.
* Gate at −30 dBFS: noise floor 0.00115 → 0.00000, tone unchanged.
* Beat detector on a 120 BPM click track: 120 BPM, 7 beats.
* Tempo 1.5×: 4.00 s → 2.67 s. Loop 2×: 4.00 s → 8.00 s.
* Join with 1 s crossfade: 4 + 4 − 1 = 7.00 s. Crossfade 2 s: 6.00 s.
* Echo: 5.25 s (tail added). Church reverb: 8.20 s.
* All 26 tools produce a valid WAV (correct channels, rate, duration) with no console errors.


## v1.5.1 — annotations stop dying mid-session

Reported as "annotations work, then suddenly stop working". Three separate causes, all
reproduced and fixed.

### Fixed

| Problem | Cause | Fix |
| --- | --- | --- |
| Drawing stopped working after scrolling away and back on a long document | Pages are unmounted when far from the viewport (to keep the DOM small) and get a **brand-new** annotation layer when they return. The layer was wired once at open, so the new layer had no pointer handlers, no active tool and no zoom transform | `AnnotationManager.attachPage()` re-wires any page when it is (re)mounted; the viewer calls it on every `pageRendered`. Selection, moving and resizing are re-wired too |
| Drawing stopped after using the hand tool | Turning pan on also forced the tool to "select", and turning it off never restored it — you were silently left in select mode | Pan mode no longer touches the tool; CSS already disables the layer while panning |
| Marks from one file appeared on the next file you opened | The debounced annotation save used the *current* document key at write time, so a save that landed after switching files was stored under the new file | The key is captured when the change happens, and pending saves are flushed before a new document loads |
| Tool buttons did nothing while the document was still loading | `useTool()` returned silently when the annotation module had not finished loading | It now says so instead of doing nothing |

### Also fixed

* Stale node references are cleared when a page is unmounted, so nothing can write to a
  detached layer.
* Keyboard, zen-edge and menu listeners are attached **once per page session**, not once
  per opened document — reopening a file used to double them, which made `H` (pan) toggle
  twice and appear dead.
* The previous document's annotation manager is destroyed when a new file opens.

### Verified

* 8 consecutive draws across 8 scroll positions of a 420-page document: 8/8.
* Draw → search → pan toggle → zoom round trip → tool switching → palette reopen → page
  jump → export: all 8 still draw.
* Draw → scroll 90 000 px away → return → draw: works, layer back in `draw` mode with the
  right transform.
* Reload the same file: marks restored. Open another file: 0 marks carried over.


## v1.5.0 — every viewer feature is reachable on a phone

### Fixed

| Problem | Cause | Fix |
| --- | --- | --- |
| View options, distraction-free, print, download and fullscreen were missing on mobile | The toolbar hid them at ≤700 px, and the ⋮ menu never contained them | The ⋮ menu now carries the whole set: 5 page layouts, 3 fit modes, rotate, reading direction, distraction-free, find, download, print and fullscreen (26 items, scrollable sheet) |
| Search button ran off the screen | The search field sat inside the toolbar, so it pushed the buttons out | The search field is its own fixed bar under the toolbar, always fully on screen |
| No way to close the search field | The close button was pushed off-screen with the rest of the field | A dedicated 40 px × button, plus `Esc` |
| Distraction-free mode was a one-way trip on a phone | The toolbar came back on `:hover`, which touch screens do not have | A floating **Exit** button, and a tap in the top strip restores the toolbar |
| Print was blocked on phones | `window.open` ran after an `await`, so the popup blocker killed it | The print window opens inside the click, before any await |
| Print/zoom/menus clipped or off-screen | The zoom presets were a desktop popover | Zoom presets open as a sheet; all menus are sheets on small screens |
| Menu and annotation palette could be open together, overlapping | No exclusivity | Opening one closes the other |
| Blank white pages while scrolling | Pages cancelled or superseded mid-render kept no state class | Any page without pixels now shows the skeleton; the render path always ends in `rendered` or `is-empty` |
| `Esc` stopped exiting fullscreen | Two `escape` handlers in the same object; the second silently replaced the first | One handler: fullscreen → distraction-free → palette → search → deselect |
| Toasts covered the bottom bar | Fixed 22 px offset | Toasts sit above the mobile bar (and above the palette when it is open) |

### Also

* `scripts/inline-critical.mjs` can now re-run on an already-inlined page (it records the
  stylesheet list in the generated comment), so CSS edits no longer need a manual refresh.


## v1.4.0 — faster first paint and a lighter homepage

Lighthouse reported LCP 7.00 s and INP 1,064 ms. Both were dominated by what the first
screen has to download and parse before it can paint.

### Changed

* **Stylesheets are inlined into every page.** Eight render-blocking `<link>` tags meant
  eight round trips before the first pixel; they are now one `<style>` block generated by
  `scripts/inline-critical.mjs`. Measured on Slow 4G + 4× CPU: **LCP 1,876 ms → 1,592 ms**
  from inlining alone.
* **The homepage no longer imports the tool catalogue.** Rendering eight tiles used to pull
  in every tool module — and pdf.js with it — about 24 extra requests. The tiles are now a
  short static list: **31 JS requests → 17**, and the module waterfall is gone.
* **`modulepreload` hints on the homepage** for the modules it actually needs, so the
  browser fetches them in parallel instead of discovering them one import at a time.
  With this and the inlining: **LCP 1,876 ms → 1,292 ms** on Slow 4G + 4× CPU.
* **The header paints before IndexedDB.** `boot()` mounted the shell only after reading
  settings; it now mounts the shell first (the theme is already applied by the inline head
  script), so the first screen is not waiting on storage.

### Notes

* Re-run `node scripts/inline-critical.mjs` after editing anything in `css/`; it rewrites
  the generated block in every HTML page.
* Interaction latency after load on the homepage is 74 ms at 4× CPU; taps made *during*
  load are still queued behind module evaluation, which is why the catalogue import had to
  go.


## v1.3.0 — the reading chrome stays put, and pages stop going blank

Reported on a 420-page slide deck viewed on a phone: the page number and tool bars slid
away when scrolling, the ⋮ button did nothing, and pages went blank while scrolling.

### Fixed

| Problem | Cause | Fix |
| --- | --- | --- |
| Page number / tools bar scrolled away and vanished | The mobile bar was `position: absolute` **inside the scrolling workspace** | It is now `position: fixed` and pinned to the viewport, above the home indicator |
| ⋮ menu did nothing on a phone | The toolbar was an `overflow: auto` container, so the dropdown was **clipped away** | No overflow container; on a phone the menu opens as a bottom sheet with 11 items, fully on screen |
| Pages went blank while scrolling (fast or slow) | During a scroll only the *current* page was rendered; every other visible page stayed unrendered white | Every visible page now gets a cheap preview during the scroll, and a page without pixels shows a skeleton instead of a white sheet |
| Blank white flashes when a page was released | Released canvases were zeroed and the wrapper was plain white | Released pages keep the `is-empty` skeleton state |
| DOM and memory grew without limit on long documents | Pages were mounted and never unmounted (110 nodes for 420 pages) | Pages more than 14 away from the viewport are unmounted back to placeholders (38 nodes) |
| Taps felt unresponsive while rendering | A page render is a long task that ran straight through a tap | Renders are queued behind interactions: queued work is dropped on input, and a new render waits ~110 ms after the last tap/scroll |

### Added

* **Home button** — in the viewer toolbar (desktop) and at the left of the mobile bar,
  plus the existing menu entry.

### Performance (CPU throttled 4×, 420-page deck, 390×844)

| | v1.2.0 | v1.3.0 |
| --- | --- | --- |
| Visible pages blank during a fast scroll | 1–2 | **0** |
| Visible pages blank during a slow scroll | 2 | **0** |
| Mounted page nodes | 110 | **38** |
| ⋮ menu paints after a tap mid-scroll | 777 ms | **379 ms** |
| Homepage LCP (4× CPU) | — | **1.34 s**, CLS 0.066 |


## v1.2.0 — fast open, smooth scrolling, real mobile layout

Everything here is about the two things you reported: a long wait before the first page,
and stutter while scrolling fast on a phone.

Measured on the same machine with the CPU throttled 4× (a stand-in for a low-end phone),
120-page document:

| | v1.1.0 | v1.2.0 |
| --- | --- | --- |
| First page on screen | 14.1 s | **11.7 s** |
| First page, 12-page document | 17.9 s | **15.7 s** |
| Scroll frame, median | 341 ms | **203 ms** |
| Scroll frame, 90th percentile | 663 ms | **254 ms** |
| Scroll frame, worst | 717 ms | **368 ms** |
| Bytes parsed before the first page | 525 KB more (pdf-lib) | pdf-lib not loaded |

### Opening a document

* **pdf-lib is no longer loaded to view a PDF.** It is half a megabyte and only needed for
  editing, so it is fetched the first time you fill a form or export — on the viewer, the
  tools and the editor alike.
* **The page-size table is built lazily.** Page 1 is measured before the first paint; the
  rest are measured as they approach the viewport, so a 500-page file costs one worker
  call instead of five hundred.
* **A cheap preview paints first.** The visible page is rendered at a fraction of the
  device pixels (a few milliseconds), then sharpened; you can read before it is perfect.
* **The PDF is fetched by us, not by PDF.js**, so the download starts while the worker
  boots instead of after it, and progress works everywhere.
* **The worker is booted early and reused**, so no second worker is started per document.
* **Metadata, thumbnails, the outline, bookmarks and form detection are deferred** until
  after the first page — and form detection now sniffs for `/AcroForm` in the raw bytes
  before parsing anything with pdf-lib.
* **Annotation and signature modules load on first use**, not on every open.
* **The service worker installs a ~150 KB shell** and warms the engine bundles in the
  background; registration waits for the browser to be idle.
* **Critical modules are preloaded** with `modulepreload`, and the document URL is
  prefetched from the query string.

### Scrolling

* **Preview-quality rendering while a scroll is in flight**: only the page under the
  reader is rendered, at ~25 % of the pixels, and the sharp pass follows when scrolling
  stops. Pages that fly past get no render at all.
* **Renders for pages that left the viewport are skipped** before they start.
* **Phones cap the pixel budget** (1.5× DPR, 3 MP per page) — invisible at 400 ppi, and it
  removes the single most expensive operation on a mid-range phone.

### Mobile layout fixes

* **The page was clipped and off-centre on every phone.** Unmounted pages kept their
  unscaled size, so the stack was measured too wide; placeholders now track the zoom.
* **Toolbar no longer overflows.** A phone shows page navigation, search, zoom and the ⋮
  menu; everything else moved into that menu.
* **The annotation palette is a bottom sheet** with 44 px targets, four tidy rows and a
  grabber, instead of a strip of tiny icons that scrolled off screen.
* **Dialogs are bottom sheets** on small screens, scroll internally and keep their buttons
  reachable.
* **No page can be wider than the screen**: the documentation grid, its tables and the
  embed generator no longer push a 617 px layout onto a 360 px screen.
* **Safe-area insets** for notched phones, 44 px bottom-bar targets, and 16 px form inputs
  so iOS stops zooming the page when a field is focused.

### Diagnostics

* `performance` marks (`luma:module`, `luma:doc-request`, `luma:pdf-parsed`,
  `luma:first-page`…) are recorded on every open and visible in DevTools — the numbers
  above come from them.


## v1.1.0 — forms, OCR, passwords and page imposition

A feature release built on four new engines, all running in the tab.

### New in the viewer

* **Fill PDF forms.** AcroForm fields (text, checkbox, radio, dropdown, list) are detected
  and rendered as real inputs on top of the page, in page coordinates, so they stay
  aligned at any zoom. Save writes the values into a copy, with an option to flatten them
  so every reader shows them.
* **Signature library.** Draw with pressure support, type a signature in three styles, or
  upload a photo — the ink is trimmed and the white paper turned transparent. Up to eight
  signatures are remembered in this browser.
* **Form status bar** shows how many fields are filled and saves in one click.

### New tools (6, now 39 in total)

| Tool | Engine | What it does |
| --- | --- | --- |
| Protect or unlock PDF | qpdf (WASM, vendored) | AES-256 password with print/copy/edit permissions; unlock with a known password |
| OCR scanned PDF | Tesseract.js | Invisible, searchable text layer, or plain text |
| PDF to Markdown | own layout heuristics | Headings, lists and paragraphs rebuilt from geometry |
| Auto-crop margins | canvas pixel scan | Trims the empty margins of every page |
| N-up sheets | pdf-lib | 2/4/6/9 pages per sheet with gaps and borders |
| List form fields | pdf-lib | Reports every field, its type and value |

### Changed

* Editor: **insert blank pages**, **undo/redo** (Ctrl+Z / Ctrl+Shift+Z) for page edits.
* Deployment files now set the `application/wasm` MIME type (needed by qpdf and by any
  WASM you add later).
* Version stamps and the service-worker cache are bumped to `1.1.0`.

### Notes

* qpdf is vendored in `vendor/qpdf/` (1.4 MB) and works offline.
* The OCR engine is downloaded on first use (~7 MB). `docs/OCR.md` explains how to vendor
  it for fully offline OCR, and how to add more languages.
* Password protection is real encryption, not a UI lock — but there is no recovery if the
  password is lost, and Luma PDF cannot crack a file whose password you do not know.

## v1.0.1 — zoom, pan and annotation performance

Fixed the four problems reported against v1.0.0.

| Problem | Cause | Fix |
| --- | --- | --- |
| Could not drag or swipe after zooming | Pages centred with `align-items: center` left the overflow unreachable (344 px at 300 %) | `align-items: safe center` + `width: max-content` |
| No way to drag the document | Panning was never implemented | Hand tool, middle-drag, Space+drag, native touch panning |
| Zoom flashed blank pages | Zooming released every canvas first | Zoom stretches the existing bitmap (0 blank frames) |
| Zoom ignored the cursor | Scroll offsets scaled naively | Zoom anchored on the page point under the pointer (0 px drift) |
| Scrolling stuttered | Every scroll tick measured every page (234 layout reads / 15 ticks) | Geometry cached per layout change (**0** reads), handler 0.2 ms |
| Annotation drawing choppy | Draft SVG rebuilt per pointermove (63 nodes/stroke) | One draft element, updated in place (2 nodes/stroke) |
| Annotations rebuilt on zoom | Full re-render on zoom/select/page change | Page coordinates + one CSS transform |
| Highlights invisible on a flat drag | Zero-height rectangle | Highlights snap to the text lines under the drag |
| Large documents opened slowly | Full DOM for every page | Off-screen pages are same-size placeholders (120-page doc: 26 mounted, 3 rendered) |

Also added: pinch-zoom, Ctrl+wheel zoom, double-click zoom, annotation keyboard shortcuts,
duplicate/delete, opacity slider, smoothed ink, and immediate text selection on first paint.

## v1.0.0 — first release

Viewer with 5 layouts, search, annotations, 33 tools, editor, embed endpoint + generator,
PWA, local library, documentation.
