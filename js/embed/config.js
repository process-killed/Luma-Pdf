/**
 * Embed configuration: strict parsing and validation of the query contract.
 * Unknown parameters are ignored (never fatal); invalid values fall back to defaults.
 */
import { EMBED_PARAMS } from '../config.js';

const BOOL_TRUE = new Set(['1', 'true', 'yes', 'on', 'show']);
const BOOL_FALSE = new Set(['0', 'false', 'no', 'off', 'hide']);

export const EMBED_DEFAULTS = {
  file: '',
  page: 1,
  zoom: 'page-width',
  fit: null,
  toolbar: true,
  sidebar: false,
  navigation: true,
  search: true,
  download: true,
  print: true,
  fullscreen: true,
  controls: 'auto',
  mobileToolbar: true,
  theme: 'auto',
  background: 'light',
  pageMode: 'vertical',
  scroll: null,
  spread: false,
  direction: 'ltr',
  language: 'en',
  annotations: false,
  outline: false,
  readonly: false,
  minimal: false,
  hideLogo: false,
  watermark: '',
  watermarkOpacity: 0.22,
  watermarkPos: 'diagonal',
  poster: false,
  title: '',
  posterText: '',
  pages: '',
  responsive: false,
  parent: '',
  sync: false,
  accent: '',
  brand: '',
  brandUrl: '',
  logo: ''
};

function asBool(value, fallback) {
  if (value == null || value === '') return fallback;
  const v = String(value).toLowerCase();
  if (BOOL_TRUE.has(v)) return true;
  if (BOOL_FALSE.has(v)) return false;
  return fallback;
}

function asEnum(value, allowed, fallback) {
  if (value == null || value === '') return fallback;
  const v = String(value).toLowerCase();
  return allowed.includes(v) ? v : fallback;
}

function asInt(value, fallback, min = 1, max = 100000) {
  const n = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/** Only hex colours reach CSS. */
function asColour(value) {
  const v = String(value || '').trim();
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : '';
}

/** http(s) or a relative path — never javascript:, data: or anything else. */
function safeLink(value) {
  if (!value) return '';
  try {
    const url = new URL(String(value), location.href);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.href;
  } catch { return ''; }
}

/** "3-7", "1,4,9-12" → sorted absolute page numbers (max 500). */
export function parsePageRange(value, pageCount = 0) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const pages = new Set();
  for (const part of raw.split(',')) {
    const chunk = part.trim();
    if (!chunk) continue;
    const m = /^(\d+)\s*-\s*(\d+)$/.exec(chunk);
    if (m) {
      let a = Number(m[1]);
      let b = Number(m[2]);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      if (a > b) [a, b] = [b, a];
      a = Math.max(1, a); b = Math.min(100000, b);
      for (let p = a; p <= b && pages.size < 500; p++) pages.add(p);
    } else if (/^\d+$/.test(chunk)) {
      const p = Number(chunk);
      if (p >= 1 && p <= 100000) pages.add(p);
    }
  }
  if (!pages.size) return null;
  let list = [...pages].sort((a, b) => a - b);
  if (pageCount) list = list.filter((p) => p <= pageCount);
  return list.length ? list : null;
}

function safeFile(value) {
  if (!value) return '';
  try {
    const url = new URL(String(value), location.href);
    if (!['http:', 'https:', 'blob:', 'data:'].includes(url.protocol)) return '';
    if (url.protocol === 'data:' && !/^data:application\/pdf/i.test(String(value))) return '';
    return url.href;
  } catch { return ''; }
}

/**
 * @param {URLSearchParams} params
 * @returns {{config: object, warnings: string[], unknown: string[]}}
 */
export function parseEmbedConfig(params) {
  const warnings = [];
  const unknown = [];
  const known = new Set(EMBED_PARAMS.map((p) => p.key));
  const cfg = { ...EMBED_DEFAULTS };

  for (const key of params.keys()) {
    if (!known.has(key)) unknown.push(key);
  }

  cfg.file = safeFile(params.get('file'));
  if (params.get('file') && !cfg.file) warnings.push('The "file" parameter is not a permitted http(s) PDF URL.');

  cfg.page = asInt(params.get('page'), 1, 1, 100000);

  const zoom = params.get('zoom');
  if (zoom) {
    if (['page-width', 'page-fit', 'actual', 'width', 'page'].includes(zoom)) cfg.zoom = zoom === 'width' ? 'page-width' : zoom === 'page' ? 'page-fit' : zoom;
    else if (/^\d+$/.test(zoom)) cfg.zoom = String(Math.min(500, Math.max(25, Number(zoom))));
    else warnings.push(`Unknown zoom value "${zoom}" — using page-width.`);
  }
  if (params.get('fit')) {
    const fit = asEnum(params.get('fit'), ['width', 'page', 'auto'], 'auto');
    if (fit === 'width') cfg.zoom = 'page-width';
    if (fit === 'page') cfg.zoom = 'page-fit';
    cfg.fit = fit;
  }

  cfg.toolbar = asBool(params.get('toolbar'), cfg.toolbar);
  cfg.sidebar = asBool(params.get('sidebar'), cfg.sidebar);
  cfg.navigation = asBool(params.get('navigation'), cfg.navigation);
  cfg.search = asBool(params.get('search'), cfg.search);
  cfg.download = asBool(params.get('download'), cfg.download);
  cfg.print = asBool(params.get('print'), cfg.print);
  cfg.fullscreen = asBool(params.get('fullscreen'), cfg.fullscreen);
  cfg.controls = asEnum(params.get('controls'), ['auto', 'always', 'never'], cfg.controls);
  cfg.mobileToolbar = asBool(params.get('mobileToolbar'), cfg.mobileToolbar);
  cfg.theme = asEnum(params.get('theme'), ['light', 'dark', 'auto'], cfg.theme);
  cfg.background = asEnum(params.get('background'), ['light', 'dark', 'sepia', 'slate', 'paper'], cfg.background);
  cfg.pageMode = asEnum(params.get('pageMode'), ['single', 'vertical', 'horizontal', 'spread', 'book'], cfg.pageMode);
  if (params.get('scroll')) {
    cfg.scroll = asEnum(params.get('scroll'), ['vertical', 'horizontal'], 'vertical');
    cfg.pageMode = cfg.scroll === 'horizontal' ? 'horizontal' : 'vertical';
  }
  if (asBool(params.get('spread'), false)) cfg.pageMode = 'spread';
  cfg.direction = asEnum(params.get('direction'), ['ltr', 'rtl'], cfg.direction);
  cfg.language = asEnum(params.get('language'), ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'ur', 'ar', 'he', 'fr', 'de', 'es', 'pt', 'zh', 'ja', 'ko', 'ru'], 'en');
  cfg.annotations = asBool(params.get('annotations'), cfg.annotations);
  cfg.outline = asBool(params.get('outline'), cfg.outline);
  cfg.readonly = asBool(params.get('readonly'), cfg.readonly);
  cfg.minimal = asBool(params.get('minimal'), cfg.minimal);
  cfg.hideLogo = asBool(params.get('hideLogo'), cfg.hideLogo);
  cfg.watermark = String(params.get('watermark') || '').slice(0, 120);
  cfg.watermarkOpacity = Math.min(0.6, Math.max(0.05, Number(params.get('watermarkOpacity')) || cfg.watermarkOpacity));
  cfg.watermarkPos = asEnum(params.get('watermarkPos'), ['diagonal', 'tiled', 'corner'], cfg.watermarkPos);

  cfg.poster = asBool(params.get('poster'), cfg.poster) || asBool(params.get('lazy'), false);
  cfg.title = String(params.get('title') || '').slice(0, 120);
  cfg.posterText = String(params.get('posterText') || '').slice(0, 160);
  cfg.responsive = asBool(params.get('responsive'), cfg.responsive);
  cfg.sync = asBool(params.get('sync'), cfg.sync);

  cfg.pages = String(params.get('pages') || '').slice(0, 400);
  if (cfg.pages && !parsePageRange(cfg.pages)) {
    warnings.push(`The "pages" value "${cfg.pages}" is not a page range — showing the whole document.`);
    cfg.pages = '';
  }

  cfg.accent = asColour(params.get('accent'));
  if (params.get('accent') && !cfg.accent) warnings.push('The "accent" value must be a hex colour like #6d4aff.');
  cfg.brand = String(params.get('brand') || '').slice(0, 40);
  cfg.brandUrl = safeLink(params.get('brandUrl'));
  cfg.logo = safeLink(params.get('logo'));

  const parent = String(params.get('parent') || '').trim();
  if (parent) {
    try {
      const url = new URL(parent);
      cfg.parent = (url.protocol === 'https:' || url.protocol === 'http:') ? url.origin : '';
    } catch { cfg.parent = ''; }
    if (!cfg.parent) warnings.push('The "parent" value must be an origin such as https://example.com.');
  }

  if (cfg.readonly) {
    cfg.download = false;
    cfg.print = false;
    cfg.annotations = false;
  }
  if (cfg.minimal) {
    cfg.sidebar = false;
    cfg.print = false;
    cfg.navigation = cfg.navigation;
  }
  return { config: cfg, warnings, unknown };
}

/** Build a query string from a config object (used by the generator). */
export function serializeEmbedConfig(cfg, { file = '' } = {}) {
  const params = new URLSearchParams();
  if (file) params.set('file', file);
  const defaults = EMBED_DEFAULTS;
  for (const [key, value] of Object.entries(cfg)) {
    if (key === 'file') continue;
    if (value === undefined || value === null || value === '' || value === defaults[key]) continue;
    if (key === 'page' && value === 1) continue;
    if (key === 'watermarkOpacity' && Number(value) === defaults.watermarkOpacity) continue;
    params.set(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value));
  }
  return params;
}

export function iframeSnippet(url, { width = '100%', height = '700', title = 'Luma PDF Viewer', lazy = true, fullscreen = true } = {}) {
  return `<iframe
  src="${url}"
  width="${width}"
  height="${height}"
  style="border:0"
  ${lazy ? 'loading="lazy"' : ''}
  ${fullscreen ? 'allowfullscreen' : ''}
  title="${title}"
></iframe>`;
}
