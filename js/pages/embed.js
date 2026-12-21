/**
 * Embed endpoint — a chrome-light viewer driven entirely by URL parameters,
 * controllable from the parent page through postMessage.
 */
import { openFromUrl, getDocumentInfo, enrichError, errorCode, getOutline } from '../viewer/pdf-engine.js';
import { Viewer } from '../viewer/viewer.js';
import { SearchController } from '../viewer/search.js';
import { ThumbnailPanel } from '../viewer/thumbnails.js';
import { AnnotationManager } from '../viewer/annotations.js';
import { Toolbar } from '../viewer/toolbar.js';
import { KeyController } from '../viewer/keyboard.js';
import { parseEmbedConfig, parsePageRange } from '../embed/config.js';
import { EmbedBridge, allowedOriginsFromParams } from '../embed/messaging.js';
import { parseBool } from '../utils/urls.js';
import { APP } from '../config.js';
import { icon } from '../ui/icons.js';
import { initMenus } from '../ui/ui.js';
import { applyTheme } from '../theme.js';
import { recommendProfile, profileConfig } from '../performance/device-detection.js';
import { detectDevice } from '../performance/device-detection.js';

const params = new URLSearchParams(location.search);
const { config, warnings, unknown } = parseEmbedConfig(params);
const S = { doc: null, viewer: null, search: null, thumbs: null, annots: null, toolbar: null, bridge: null, info: null };

const els = {};

function main() {
  els.app = document.getElementById('embed-app');
  els.toolbar = document.getElementById('embed-toolbar');
  els.workspace = document.getElementById('workspace');
  els.stack = document.getElementById('page-stack');
  els.sidebar = document.getElementById('embed-sidebar');
  els.status = document.getElementById('embed-status');
  els.statusCard = document.getElementById('embed-status-card');
  els.watermark = document.getElementById('watermark');

  if (config.language) document.documentElement.lang = config.language;
  applyTheme(config.theme);
  document.documentElement.dataset.readbg = config.background;

  applyAccent(config.accent);
  paintWatermark();
  if (config.sync) restoreFromHash();

  if (config.sidebar) {
    els.sidebar.dataset.collapsed = 'false';
    S.sidebarOpen = true;
  }

  if (config.mobileToolbar) document.getElementById('embed-mobile').style.display = '';
  else document.getElementById('embed-mobile').style.display = 'none';

  buildToolbar();
  initMenus();
  wireMobile();
  wireSidebar();

  installBridge();

  if (!config.file) {
    showMessage('No PDF specified', 'Add a <code>file</code> parameter with the URL of a PDF, for example <code>embed.html?file=https://example.com/report.pdf</code>.');
    ready();
    return;
  }

  if (config.poster) {
    S.toolbar?.setDocument(config.title || filename(config.file), '');
    showPoster();
  } else {
    loadDocument();
  }
  ready();
}

/** Accent colour: two tokens are enough to recolour buttons, focus rings and chips. */
function applyAccent(colour) {
  if (!colour) return;
  const root = document.documentElement;
  root.style.setProperty('--embed-accent', colour);
  root.style.setProperty('--brand-500', colour);
  root.style.setProperty('--brand-600', colour);
  root.style.setProperty('--accent-text', colour);
  root.style.setProperty('--focus-ring', colour);
  root.style.setProperty('--accent-soft', `color-mix(in srgb, ${colour} 16%, transparent)`);
}

function paintWatermark() {
  if (!config.watermark) return;
  els.watermark.hidden = false;
  els.watermark.dataset.pos = config.watermarkPos || 'diagonal';
  els.watermark.style.setProperty('--wm-opacity', `${Math.round((config.watermarkOpacity ?? 0.22) * 100)}%`);
  const count = config.watermarkPos === 'tiled' ? 9 : 1;
  els.watermark.innerHTML = Array.from({ length: count }, () => `<span>${escapeHtml(config.watermark)}</span>`).join('');
}

function showPoster() {
  const poster = document.getElementById('embed-poster');
  poster.hidden = false;
  els.poster = poster;
  const name = config.title || filename(config.file);
  poster.querySelector('[data-ref="posterTitle"]').textContent = name;
  const sub = poster.querySelector('[data-ref="posterText"]');
  if (config.posterText) sub.textContent = config.posterText;
  else sub.hidden = true;
  const mark = poster.querySelector('[data-ref="posterMark"]');
  mark.innerHTML = config.logo
    ? `<img src="${escapeHtml(config.logo)}" alt="">`
    : `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8.5" fill="var(--brand-500, #6e56cf)"/><path d="M10.6 8h6.9l4.9 4.8V23a1.4 1.4 0 0 1-1.4 1.4H10.6A1.4 1.4 0 0 1 9.2 23V9.4A1.4 1.4 0 0 1 10.6 8z" fill="#fff"/></svg>`;
  // Page count and size are only known once we fetch — ask for the headers only.
  fetch(config.file, { method: 'HEAD', mode: 'cors' })
    .then((res) => {
      const size = Number(res.headers.get('content-length'));
      const cell = poster.querySelector('[data-ref="posterSize"]');
      if (Number.isFinite(size) && size > 0) cell.textContent = size > 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;
      else cell.closest('div').hidden = true;
    })
    .catch(() => {
      const cell = poster.querySelector('[data-ref="posterSize"]');
      if (cell) cell.closest('div').hidden = true;
    });
  const range = parsePageRange(config.pages);
  const pagesCell = poster.querySelector('[data-ref="posterPages"]');
  if (range) pagesCell.textContent = `${range.length} page${range.length === 1 ? '' : 's'}`;
  else pagesCell.closest('div').hidden = true;
  document.getElementById('poster-open').addEventListener('click', () => {
    poster.hidden = true;
    S.bridge?.emit('luma:loadRequested', { file: config.file });
    loadDocument();
  });
  S.bridge?.emit('luma:poster', { title: name, file: config.file });
}

function restoreFromHash() {
  const m = /#page=(\d+)/.exec(location.hash);
  if (m) config.page = Math.max(1, Number(m[1]) || 1);
}

function ready() {
  // Announce readiness even before a document loads, so parents can queue commands.
  setTimeout(() => {
    S.bridge?.emit('luma:ready', { version: APP.version, config: publicConfig() });
  }, 30);
}

function publicConfig() {
  const { file, ...rest } = config;
  return rest;
}

/* ---------------- Toolbar ---------------- */
function buildToolbar() {
  if (!config.toolbar) {
    els.toolbar.style.display = 'none';
    return;
  }
  els.toolbar.dataset.compact = String(config.minimal);
  S.toolbar = new Toolbar(els.toolbar, {
    title: true,
    sidebar: config.sidebar,
    search: config.search,
    download: config.download && !config.readonly,
    print: config.print && !config.readonly,
    fullscreen: config.fullscreen,
    annotations: config.annotations && !config.readonly,
    navigation: config.navigation,
    moreMenu: false,
    onSidebar: toggleSidebar,
    onPrev: () => stepPage(-1),
    onNext: () => stepPage(1),
    onGoTo: (n) => gotoPage(S.range ? S.range[Math.max(0, Math.min(S.range.length - 1, Number(n) - 1))] : n),
    onZoomIn: () => S.viewer?.zoomIn().then(syncZoom),
    onZoomOut: () => S.viewer?.zoomOut().then(syncZoom),
    onZoom: (z) => S.viewer?.setZoom(z).then(syncZoom),
    onFit: (f) => S.viewer?.setZoom(f).then(syncZoom),
    onMode: (m) => { S.viewer?.setMode(m); S.toolbar.setMode(m); },
    onRotate: () => S.viewer?.rotate(90),
    onDirection: () => S.viewer?.setDirection(S.viewer.direction === 'rtl' ? 'ltr' : 'rtl'),
    onBackground: (bg) => { document.documentElement.dataset.readbg = bg; },
    onSearch: (term) => runSearch(term),
    onSearchNext: () => S.search?.next(),
    onSearchPrev: () => S.search?.prev(),
    onSearchClose: () => S.search?.clear(),
    onSearchOpen: () => S.toolbar.refs.searchInput?.focus(),
    onAnnotate: toggleAnnotations,
    onDownload: doDownload,
    onPrint: doPrint,
    onFullscreen: doFullscreen,
    onZen: () => { els.app.dataset.zen = els.app.dataset.zen === 'true' ? 'false' : 'true'; },
    onOpenFile: () => {},
    onOpenUrl: () => {},
    onCopyText: () => {},
    onExportText: () => {},
    onScreenshot: () => {},
    onExportPdf: () => {},
    onExportPages: () => {},
    onInfo: () => {},
    onSaveToLibrary: () => {}
  }).mount();
  S.toolbar.setMode(config.pageMode);
  S.toolbar.setDocument('Loading…', '');
  if (!config.hideLogo || config.brand) {
    const brand = document.createElement('a');
    brand.className = 'embed-brand';
    brand.href = 'index.html';
    brand.target = '_blank';
    brand.rel = 'noopener';
    brand.title = 'Powered by Luma PDF';
    brand.innerHTML = `<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8.5" fill="#6e56cf"/><path d="M10.6 8h6.9l4.9 4.8V23a1.4 1.4 0 0 1-1.4 1.4H10.6A1.4 1.4 0 0 1 9.2 23V9.4A1.4 1.4 0 0 1 10.6 8z" fill="#fff"/></svg><span>Luma PDF</span>`;
    els.toolbar.append(brand);
  }
}

/* ---------------- Document ---------------- */
async function loadDocument() {
  showMessage('Loading document…', 'This may take a moment for large files.', true);
  try {
    const doc = await openFromUrl(config.file, {
      onProgress: (p) => showMessage('Loading document…', `${Math.round(p * 100)}% downloaded`, true, p)
    });
    S.doc = doc;
    els.status.hidden = true;
    S.range = parsePageRange(config.pages, doc.numPages);
    if (S.range) {
      const start = S.range.includes(config.page) ? config.page : S.range[0];
      config.page = start;
    }

    const device = detectDevice();
    const profile = profileConfig(recommendProfile(device));

    S.viewer = new Viewer({
      workspace: els.workspace,
      stack: els.stack,
      doc,
      profile,
      mode: config.pageMode,
      zoom: config.zoom,
      direction: config.direction,
      gap: 14,
      onEvent: onViewerEvent
    });
    await S.viewer.init({ startPage: config.page });

    const shownCount = S.range ? S.range.length : doc.numPages;
    S.toolbar?.setDocument(config.title || filename(config.file), `${shownCount} page${shownCount === 1 ? '' : 's'}`);
    if (config.brand) paintBrand();
    S.toolbar?.setPage(relativePage(S.viewer.current), shownPages());
    S.toolbar?.setZoom(Math.round(S.viewer.scale * 100));
    document.getElementById('mobile-total').textContent = '/ ' + shownPages();

    S.search = new SearchController({ doc, viewer: S.viewer, onState: onSearchState });

    if (config.annotations && !config.readonly) {
      S.annots = new AnnotationManager({ viewer: S.viewer, onChange: () => S.bridge?.emit('luma:annotationChanged', { count: S.annots.items.length }) });
      S.annots.attach();
      S.annots.enableSelectInteractions();
      S.annots.syncZoom();
    }

    if (config.sidebar) {
      S.thumbs = new ThumbnailPanel({
        doc, viewer: S.viewer, container: document.getElementById('embed-thumbs'),
        profile, onSelect: (n) => { gotoPage(n); closeSidebarMobile(); }
      });
      S.thumbs.build();
      loadOutline();
    }

    try {
      S.info = await getDocumentInfo(doc);
      S.bridge?.emit('luma:documentInfo', infoPayload());
    } catch { /* ignore */ }

    bindKeys();
    wireSelection();
    reportHeight();
    if (config.sync && !location.hash) history.replaceState(null, '', `#page=${S.viewer.current}`);
    S.bridge?.emit('luma:loaded', { pages: doc.numPages, shown: shownCount, range: S.range || null, ...infoPayload() });
    if (warnings.length) console.warn('Luma PDF embed:', warnings.join(' '));
    if (unknown.length) console.info('Luma PDF embed: ignored unknown parameters:', unknown.join(', '));
  } catch (err) {
    const enriched = enrichError(err, { url: config.file });
    showMessage(
      errorCode(enriched) === 'NETWORK_CORS' ? 'The PDF could not be loaded' : 'This document could not be opened',
      enriched.message
    );
    S.bridge?.emit('luma:error', { code: errorCode(enriched), message: enriched.message });
  }
}

function filename(url) {
  try {
    const name = decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() || 'document.pdf');
    return /\.pdf$/i.test(name) ? name : name + '.pdf';
  } catch { return 'document.pdf'; }
}

function infoPayload() {
  return {
    pages: S.doc?.numPages || 0,
    page: S.viewer?.current || 1,
    title: S.info?.title || filename(config.file),
    author: S.info?.author || '',
    subject: S.info?.subject || '',
    creator: S.info?.creator || '',
    producer: S.info?.producer || '',
    file: config.file
  };
}

async function loadOutline() {
  const host = document.getElementById('embed-outline');
  try {
    const tree = await getOutline(S.doc);
    if (!tree.length) { host.innerHTML = `<div class="sidebar-empty">No outline in this PDF.</div>`; return; }
    const build = (items) => {
      const list = document.createElement('div');
      list.className = 'outline-list';
      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'outline-item';
        btn.style.paddingLeft = `${8 + item.depth * 10}px`;
        btn.innerHTML = `<span class="truncate">${escapeHtml(item.title)}</span>${item.page ? `<span class="oi-page">${item.page}</span>` : ''}`;
        btn.addEventListener('click', () => { gotoPage(item.page || 1); closeSidebarMobile(); });
        list.append(btn);
        if (item.children?.length) list.append(build(item.children));
      });
      return list;
    };
    host.replaceChildren(build(tree));
  } catch {
    host.innerHTML = `<div class="sidebar-empty">No outline in this PDF.</div>`;
  }
}

/** Pages the embed is allowed to show (null = the whole document). */
function shownPages() { return S.range ? S.range.length : (S.doc?.numPages || 0); }

/** Relative position inside the allowed range (1-based). */
function relativePage(abs = S.viewer?.current || 1) {
  if (!S.range) return abs;
  const i = S.range.indexOf(abs);
  return i === -1 ? 1 : i + 1;
}

function gotoPage(abs) {
  if (!S.viewer) return;
  let page = Math.round(Number(abs) || 1);
  if (S.range) {
    if (!S.range.includes(page)) {
      // Nearest allowed page instead of a dead end.
      page = S.range.reduce((best, p) => (Math.abs(p - page) < Math.abs(best - page) ? p : best), S.range[0]);
    }
  } else {
    page = Math.min(Math.max(1, page), S.doc?.numPages || page);
  }
  S.viewer.goToPage(page);
}

function stepPage(delta) {
  if (!S.range) {
    if (delta > 0) S.viewer?.nextPage(); else S.viewer?.prevPage();
    return;
  }
  const i = S.range.indexOf(S.viewer.current);
  const next = S.range[Math.min(S.range.length - 1, Math.max(0, (i === -1 ? 0 : i) + delta))];
  if (next) S.viewer.goToPage(next);
}

function onViewerEvent(type, detail) {
  if (type === 'pageChanged') {
    if (S.range && !S.range.includes(detail.page) && !S._clamping) {
      // Scrolling past the allowed window snaps back to the edge of it.
      S._clamping = true;
      gotoPage(detail.page);
      setTimeout(() => { S._clamping = false; }, 320);
      return;
    }
    S.toolbar?.setPage(relativePage(detail.page), shownPages());
    document.getElementById('mobile-page').value = String(relativePage(detail.page));
    document.getElementById('mobile-total').textContent = '/ ' + shownPages();
    S.thumbs?.setCurrent(detail.page);
    if (config.sync) {
      const hash = `#page=${detail.page}`;
      if (location.hash !== hash) history.replaceState(null, '', hash);
    }
    S.bridge?.emit('luma:pageChanged', {
      page: detail.page,
      total: detail.total,
      shownPage: relativePage(detail.page),
      shownTotal: shownPages(),
      range: S.range || null
    });
    if (config.responsive) reportHeight();
  } else if (type === 'zoomChanged') {
    S.toolbar?.setZoom(detail.percent);
    S.annots?.syncZoom();
    S.bridge?.emit('luma:zoomChanged', { percent: detail.percent, scale: detail.scale });
  } else if (type === 'zoomSettled') {
    S.annots?.syncZoom();
    S.search?.refresh();
  } else if (type === 'modeChanged') {
    S.toolbar?.setMode(detail.mode);
  }
}

/** Custom brand name/logo in place of the Luma mark. */
function paintBrand() {
  const brand = els.toolbar?.querySelector('.embed-brand');
  if (!brand) return;
  const label = escapeHtml(config.brand);
  const icon = config.logo
    ? `<img src="${escapeHtml(config.logo)}" alt="">`
    : brand.querySelector('svg')?.outerHTML || '';
  brand.innerHTML = `${icon}<span>${label}</span>`;
  if (config.brandUrl) {
    brand.href = config.brandUrl;
    brand.target = '_blank';
    brand.rel = 'noopener noreferrer';
    brand.title = config.brand;
  } else {
    brand.removeAttribute('href');
    brand.style.cursor = 'default';
  }
}

/** Tell the host page how tall the embed wants to be, so it can size the iframe. */
function reportHeight() {
  if (!config.responsive) return;
  const toolbarH = config.toolbar ? (els.toolbar?.offsetHeight || 0) : 0;
  const page = S.viewer?.pages?.[S.viewer.current - 1];
  const pageH = page?.wrap ? page.wrap.getBoundingClientRect().height : 0;
  const height = Math.round(toolbarH + Math.max(360, pageH + 48));
  if (height === S._lastHeight) return;
  S._lastHeight = height;
  S.bridge?.emit('luma:height', { height, width: els.app.clientWidth });
}

/** Text selection → luma:selection (useful for "quote this" features). */
function wireSelection() {
  let timer = null;
  document.addEventListener('selectionchange', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const text = String(document.getSelection()?.toString() || '').trim().slice(0, 600);
      if (!text) return;
      S.bridge?.emit('luma:selection', { text, page: S.viewer?.current || 1 });
    }, 260);
  });
  window.addEventListener('resize', () => { reportHeight(); }, { passive: true });
}

/** PNG of the page the reader is looking at. */
async function snapshotPage(pageNumber = null) {
  const num = Math.round(Number(pageNumber) || S.viewer?.current || 1);
  if (!S.doc) throw new Error('No document loaded.');
  if (num < 1 || num > S.doc.numPages) throw new Error(`Page ${num} does not exist.`);
  const pv = S.viewer?.pages?.[num - 1];
  if (!pv) throw new Error(`Page ${num} is not mounted yet.`);
  // A snapshot must be sharp: hold the "keep the current page sharp" policy while the
  // requested page renders, otherwise it is downgraded to a thumbnail immediately.
  S.viewer._focusLock = true;
  try {
    if (!pv.rendered || !pv.canvas?.width || pv.quality !== 'full') {
      S.viewer.requestRender(num, true, 'full');
      const started = Date.now();
      while ((!pv.rendered || !pv.canvas?.width || pv.quality !== 'full') && Date.now() - started < 5000) {
        await new Promise((r) => setTimeout(r, 80));
      }
    }
  } finally {
    S.viewer._focusLock = false;
  }
  if (!pv.canvas?.width) throw new Error(`Page ${num} could not be rendered.`);
  return { page: num, dataUrl: pv.canvas.toDataURL('image/png'), width: pv.canvas.width, height: pv.canvas.height };
}

/** Temporary highlight drawn over the text layer for a phrase. */
function highlightPhrase(text) {
  document.querySelectorAll('.embed-hit').forEach((n) => n.remove());
  if (!text) return 0;
  const needle = String(text).toLowerCase();
  let hits = 0;
  document.querySelectorAll('.page-wrap .textLayer span').forEach((span) => {
    if (!span.textContent || !span.textContent.toLowerCase().includes(needle)) return;
    const r = span.getBoundingClientRect();
    const wrap = span.closest('.page-wrap');
    const box = wrap?.getBoundingClientRect();
    if (!box) return;
    const mark = document.createElement('div');
    mark.className = 'embed-hit';
    mark.style.cssText = `position:absolute;left:${r.left - box.left}px;top:${r.top - box.top}px;width:${r.width}px;height:${r.height}px;background:color-mix(in srgb, var(--brand-500) 32%, transparent);border-radius:3px;pointer-events:none;z-index:3`;
    wrap.append(mark);
    hits++;
  });
  return hits;
}

function syncZoom() {
  if (!S.viewer) return;
  S.toolbar?.setZoom(Math.round(S.viewer.scale * 100));
  S.annots?.syncZoom();
}

function runSearch(term) {
  if (!S.search) return;
  clearTimeout(runSearch._t);
  runSearch._t = setTimeout(async () => {
    const results = await S.search.run(term);
    S.bridge?.emit('luma:searchCompleted', { term, matches: results.length, page: results[0]?.page || null });
  }, 220);
}

function onSearchState({ results, active, done, term }) {
  if (!S.toolbar) return;
  if (!term) { S.toolbar.setSearchCount(''); return; }
  S.toolbar.setSearchCount(done ? (results.length ? `${active + 1}/${results.length}` : 'No matches') : '…');
}

/* ---------------- Chrome actions ---------------- */
function toggleSidebar() {
  if (window.innerWidth <= 860) {
    const open = els.sidebar.dataset.open === 'true';
    els.sidebar.dataset.open = String(!open);
    return;
  }
  const collapsed = els.sidebar.dataset.collapsed !== 'false';
  els.sidebar.dataset.collapsed = String(!collapsed);
  S.toolbar?.setSidebarPressed(!collapsed);
}

function closeSidebarMobile() {
  if (window.innerWidth <= 860) els.sidebar.dataset.open = 'false';
}

function wireSidebar() {
  document.querySelectorAll('#embed-sidebar .sb-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#embed-sidebar .sb-tab').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      document.querySelectorAll('#embed-sidebar .sidebar-panel').forEach((p) => { p.dataset.active = String(p.dataset.panel === tab.dataset.tab); });
    });
  });
}

function wireMobile() {
  document.querySelectorAll('[data-mobile]').forEach((b) => {
    b.addEventListener('click', () => {
      const act = b.dataset.mobile;
      if (act === 'prev') stepPage(-1);
      else if (act === 'next') stepPage(1);
      else if (act === 'search') S.toolbar?.openSearch();
      else if (act === 'panel') toggleSidebar();
    });
  });
  document.getElementById('mobile-page').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const n = Number.parseInt(e.target.value, 10);
      if (Number.isFinite(n)) {
        gotoPage(S.range ? S.range[Math.max(0, Math.min(S.range.length - 1, n - 1))] : n);
      }
      e.target.blur();
    }
  });
}

function toggleAnnotations() {
  if (!S.annots) return;
  const bar = document.getElementById('annot-bar');
  if (bar) { bar.dataset.open = bar.dataset.open === 'true' ? 'false' : 'true'; return; }
  // Minimal annotation palette for embeds.
  const palette = document.createElement('div');
  palette.className = 'annot-bar';
  palette.id = 'annot-bar';
  palette.dataset.open = 'true';
  palette.innerHTML = `
    <button class="tb-btn" data-tool="select" aria-pressed="true" title="Select">${icon('move')}</button>
    <button class="tb-btn" data-tool="highlight" title="Highlight">${icon('highlighter')}</button>
    <button class="tb-btn" data-tool="pen" title="Pen">${icon('pen')}</button>
    <button class="tb-btn" data-tool="rect" title="Rectangle">${icon('square')}</button>
    <button class="tb-btn" data-tool="text" title="Text">${icon('type')}</button>
    <span class="tb-sep"></span>
    <button class="tb-btn" data-tool="undo" title="Undo">${icon('undo')}</button>
    <button class="tb-btn" data-tool="delete" title="Delete selected">${icon('trash')}</button>`;
  els.toolbar.after(palette);
  palette.querySelectorAll('[data-tool]').forEach((b) => {
    b.addEventListener('click', () => {
      const t = b.dataset.tool;
      if (t === 'undo') { S.annots.undo(); return; }
      if (t === 'delete') { S.annots.deleteSelected(); return; }
      S.annots.setTool(t);
      palette.querySelectorAll('[data-tool]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });
  S.toolbar.setAnnotPressed(true);
}

async function doDownload() {
  try {
    const res = await fetch(config.file, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename(config.file);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    console.warn('Download failed', e);
    window.open(config.file, '_blank', 'noopener');
  }
}

function doPrint() {
  window.print();
}

async function doFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await els.app.requestFullscreen();
      S.toolbar?.setFullscreen(true);
      S.bridge?.emit('luma:fullscreenChanged', { fullscreen: true });
    } else {
      await document.exitFullscreen();
      S.toolbar?.setFullscreen(false);
      S.bridge?.emit('luma:fullscreenChanged', { fullscreen: false });
    }
  } catch { /* ignore */ }
}

/* ---------------- Messaging ---------------- */
function installBridge() {
  S.bridge = new EmbedBridge({
    setPage: (p) => {
      const page = Number(p?.page ?? p);
      if (Number.isFinite(page)) {
        // A relative index is honoured when a page range is active.
        const abs = S.range ? S.range[Math.max(0, Math.min(S.range.length - 1, page - 1))] : page;
        gotoPage(abs);
      }
      return { page: S.viewer?.current || 1, shownPage: relativePage(), shownTotal: shownPages() };
    },
    getState: () => ({
      loaded: !!S.doc,
      pages: S.doc?.numPages || 0,
      page: S.viewer?.current || 1,
      shownPage: relativePage(),
      shownTotal: shownPages(),
      range: S.range || null,
      zoom: S.viewer ? Math.round(S.viewer.scale * 100) : null,
      mode: S.viewer?.mode || null,
      theme: config.theme,
      accent: config.accent || '',
      title: config.title || filename(config.file),
      annotations: S.annots?.items?.length || 0
    }),
    load: () => {
      if (S.doc) return { loaded: true };
      const poster = document.getElementById('embed-poster');
      if (poster) poster.hidden = true;
      loadDocument();
      return { loading: true };
    },
    setPageMode: (p) => {
      const mode = String(p?.mode ?? p ?? '');
      if (!['vertical', 'single', 'horizontal', 'spread', 'book'].includes(mode)) throw new Error('Unknown page mode.');
      S.viewer?.setMode(mode);
      S.toolbar?.setMode(mode);
      S.bridge?.emit('luma:modeChanged', { mode });
      return { mode };
    },
    rotate: (p) => {
      const deg = Number(p?.degrees ?? 90) || 90;
      S.viewer?.rotate(deg);
      return { rotation: S.viewer?.rotation || 0 };
    },
    setBackground: (p) => {
      const bg = String(p?.background ?? p ?? 'light');
      if (!['light', 'dark', 'sepia', 'slate', 'paper'].includes(bg)) throw new Error('Unknown background.');
      document.documentElement.dataset.readbg = bg;
      return { background: bg };
    },
    setAccent: (p) => {
      const colour = String(p?.accent ?? p ?? '');
      if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(colour)) throw new Error('Accent must be a hex colour.');
      applyAccent(colour);
      return { accent: colour };
    },
    getMatches: () => ({
      term: S._lastTerm || '',
      matches: (S.search?.results || []).map((r) => ({ page: r.page, text: String(r.text || '').slice(0, 120) })),
      total: S.search?.results?.length || 0
    }),
    clearSearch: () => { S.search?.clear(); S.toolbar?.closeSearch(); S._lastTerm = ''; return { ok: true }; },
    nextMatch: () => { S.search?.next(); return { index: S.search?.active ?? 0 }; },
    previousMatch: () => { S.search?.prev(); return { index: S.search?.active ?? 0 }; },
    getPageText: async (p) => {
      const num = Math.round(Number(p?.page ?? p) || S.viewer?.current || 1);
      if (!S.doc) throw new Error('No document loaded.');
      const page = await S.doc.getPage(Math.min(Math.max(1, num), S.doc.numPages));
      const content = await page.getTextContent();
      return { page: num, text: content.items.map((i) => i.str).join(' ').replace(/\s+/g, ' ').trim().slice(0, 20000) };
    },
    scrollToText: (p) => {
      const text = String(p?.text ?? p ?? '').trim();
      if (!text) throw new Error('scrollToText needs a text value.');
      const needle = text.toLowerCase();
      const spans = [...document.querySelectorAll('.page-wrap .textLayer span')];
      const hit = spans.find((sp) => sp.textContent?.toLowerCase().includes(needle));
      if (!hit) return { found: false };
      const wrap = hit.closest('.page-wrap');
      const num = Number(wrap?.dataset.page) || S.viewer?.current || 1;
      gotoPage(num);
      setTimeout(() => {
        hit.scrollIntoView({ block: 'center', behavior: 'smooth' });
        highlightPhrase(text);
      }, 220);
      return { found: true, page: num };
    },
    highlightRange: (p) => {
      const text = String(p?.text ?? p ?? '').trim();
      if (!text) throw new Error('highlightRange needs a text value.');
      const hits = highlightPhrase(text);
      return { hits };
    },
    snapshot: async (p) => snapshotPage(p?.page ?? null),
    getAnnotations: () => ({
      count: S.annots?.items?.length || 0,
      items: (S.annots?.items || []).map((a) => ({
        id: a.id, type: a.type, page: a.page, x: a.x, y: a.y, w: a.w, h: a.h, color: a.color, text: a.text || ''
      }))
    }),
    clearAnnotations: () => { S.annots?.clearAll?.(); return { count: 0 }; },
    setZoom: (p) => {
      const zoom = p?.zoom ?? p;
      if (zoom != null) S.viewer?.setZoom(String(zoom)).then(syncZoom);
      return { zoom: S.viewer ? Math.round(S.viewer.scale * 100) : 100 };
    },
    nextPage: () => { stepPage(1); return { page: S.viewer?.current, shownPage: relativePage() }; },
    previousPage: () => { stepPage(-1); return { page: S.viewer?.current, shownPage: relativePage() }; },
    searchText: (p) => {
      const term = String(p?.text ?? p ?? '');
      S.search?.run(term);
      return { term };
    },
    print: () => { doPrint(); return { ok: true }; },
    download: () => { doDownload(); return { ok: true }; },
    toggleSidebar: () => { toggleSidebar(); return { sidebar: els.sidebar.dataset.collapsed !== 'false' }; },
    toggleFullscreen: () => { doFullscreen(); return { fullscreen: !!document.fullscreenElement }; },
    getDocumentInfo: () => infoPayload(),
    setTheme: (p) => {
      const theme = String(p?.theme ?? p ?? 'auto');
      applyTheme(theme);
      return { theme };
    },
    open: (p) => {
      const url = String(p?.url ?? p ?? '');
      if (!/^https?:\/\//i.test(url)) throw new Error('Only http(s) URLs can be opened.');
      location.replace(`embed.html?file=${encodeURIComponent(url)}`);
      return { url };
    }
  }, { allowOrigins: allowedOriginsFromParams(params) }).install();

  document.addEventListener('fullscreenchange', () => {
    S.toolbar?.setFullscreen(!!document.fullscreenElement);
    S.bridge?.emit('luma:fullscreenChanged', { fullscreen: !!document.fullscreenElement });
  });
}

function bindKeys() {
  new KeyController({
    next: () => stepPage(1),
    prev: () => stepPage(-1),
    first: () => gotoPage(S.range ? S.range[0] : 1),
    last: () => gotoPage(S.range ? S.range[S.range.length - 1] : S.doc?.numPages || 1),
    search: () => S.toolbar?.openSearch(),
    print: () => doPrint(),
    save: () => doDownload(),
    zoomIn: () => S.viewer?.zoomIn().then(syncZoom),
    zoomOut: () => S.viewer?.zoomOut().then(syncZoom),
    fitWidth: () => S.viewer?.fitWidth().then(syncZoom),
    fitPage: () => S.viewer?.fitPage().then(syncZoom),
    escape: () => { if (document.fullscreenElement) document.exitFullscreen(); else S.toolbar?.closeSearch(); },
    sidebar: () => toggleSidebar(),
    fullscreen: () => doFullscreen(),
    rotate: () => S.viewer?.rotate(90)
  }).attach();
}

/* ---------------- Status ---------------- */
function showMessage(title, message, busy = false, progress = null) {
  els.status.hidden = false;
  els.statusCard.innerHTML = `
    ${busy ? `<div class="row" style="justify-content:center;margin-bottom:12px"><span class="spinner" style="width:20px;height:20px"></span></div>` : ''}
    <h2>${escapeHtml(title)}</h2>
    <p>${message}</p>
    ${progress !== null ? `<div class="status-progress" style="margin-top:14px"><div class="progress"><i style="width:${Math.round(progress * 100)}%"></i></div></div>` : ''}`;
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

main();
