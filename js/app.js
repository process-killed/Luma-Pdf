// Luma PDF — application bootstrap and shared actions.
import { initSettings, store } from './state.js';
import { initTheme } from './theme.js';
import { mountShell } from './shell.js';
import { detectDevice, recommendProfile, profileConfig, mobileCap } from './performance/device-detection.js';
import { initInstall } from './pwa/install.js';
import { registerServiceWorker } from './pwa/updates.js';
import { saveDocument } from './storage/library.js';
import { checkFileSize, isPdfFile, readAsArrayBuffer } from './utils/files.js';
import { normalizeUrl } from './utils/urls.js';
import { toast } from './ui/ui.js';

export const device = detectDevice();

/** Boot the shared shell and services for any page. */
/**
 * Nothing in this app should ever fail silently: an unexpected error becomes a readable
 * message instead of a dead button.
 */
let guardInstalled = false;
function installErrorGuard() {
  if (guardInstalled) return;
  guardInstalled = true;
  window.addEventListener('error', (event) => {
    if (event?.defaultPrevented) return;
    const message = event?.error?.message || event?.message || 'Something went wrong.';
    if (/ResizeObserver loop/i.test(message)) return;   // harmless, noisy
    console.error('[luma] uncaught', event?.error || message);
    try { toast('Something went wrong. Your file is safe — try again, or reload the page.', { type: 'error', duration: 6000 }); } catch { /* no toast host */ }
  });
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    const message = reason?.message || String(reason || '');
    if (/AbortError|RenderingCancelledException|The play\(\) request was interrupted/i.test(message)) return;
    console.error('[luma] unhandled rejection', reason);
    try { toast('That action could not be completed. Nothing was uploaded or lost.', { type: 'error', duration: 6000 }); } catch { /* ignore */ }
  });
}

export async function boot({ active = '', minimal = false, serviceWorker = true } = {}) {
  installErrorGuard();
  // Theme and shell first (the theme is already applied by the inline head script), so
  // the header paints without waiting on IndexedDB.
  if (active !== 'viewer') mountShell({ active, minimal });
  await initSettings();
  const chosen = store.get('performanceProfile');
  const profileName = chosen && chosen !== 'auto' ? chosen : recommendProfile(device);
  document.documentElement.dataset.detectedProfile = profileName;
  document.documentElement.dataset.performance = profileName;
  initTheme();
  initInstall();
  if (!minimal && !['viewer', 'editor', 'embed'].includes(active)) {
    import('./ui/join.js').then((m) => {
      // First visit: one welcome gate. Afterwards: the quiet card, at most every two weeks.
      const gate = m.mountJoinGate({ onDone: () => setTimeout(() => m.scheduleJoinNudge(), 4000) });
      if (!gate) m.scheduleJoinNudge();
    }).catch(() => {});
  }
  // Registration and the offline warm-up compete for CPU with the first page, so they
  // wait until the browser is idle.
  if (serviceWorker) {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1800));
    idle(() => registerServiceWorker(), { timeout: 5000 });
  }
  return { profile: mobileCap(profileConfig(profileName), device) };
}

export function currentProfile() {
  const chosen = store.get('performanceProfile');
  return mobileCap(profileConfig(chosen && chosen !== 'auto' ? chosen : recommendProfile(device)), device);
}

/* ---------- Opening documents ---------- */

/** Validate, persist locally and open a user-selected PDF in the viewer. */
export async function openLocalFile(file, { target = 'viewer.html', save = true } = {}) {
  if (!file) return null;
  if (!isPdfFile(file)) {
    toast('That file is not a PDF. Choose a file ending in .pdf.', { type: 'error' });
    return null;
  }
  try {
    const { warn } = checkFileSize(file);
    if (warn) toast('Large document: rendering may be slow on low-memory devices.', { type: 'warn' });
  } catch (e) {
    toast(e.message, { type: 'error', duration: 8000 });
    return null;
  }

  if (!save) {
    // Pass the bytes across pages through a short-lived session slot.
    const buffer = await readAsArrayBuffer(file);
    const key = 'pending-' + Date.now().toString(36);
    try {
      sessionStorage.setItem('luma.pending.' + key, '1');
      window.__lumaPending = { key, name: file.name, buffer };
    } catch { /* ignore */ }
    return null;
  }

  try {
    const record = await saveDocument({ name: file.name, blob: file, size: file.size });
    const url = `${target}?doc=${encodeURIComponent(record.id)}`;
    location.href = url;
    return record;
  } catch (e) {
    toast('Could not store the document locally: ' + e.message, { type: 'error' });
    return null;
  }
}

/** Open a remote PDF URL in the viewer (CORS permitting). */
export function openRemoteUrl(rawUrl, { target = 'viewer.html', page = null } = {}) {
  const url = normalizeUrl(rawUrl);
  if (!url) {
    toast('Enter a full http:// or https:// link to a PDF file.', { type: 'error' });
    return null;
  }
  const q = new URLSearchParams({ file: url });
  if (page) q.set('page', String(page));
  location.href = `${target}?${q.toString()}`;
  return url;
}

/** Wire a dropzone: click, keyboard, drag & drop and paste. */
export function wireDropzone(zone, handler, { input } = {}) {
  if (!zone) return;
  const fileInput = input || zone.querySelector('input[type="file"]');
  const pick = () => fileInput?.click();
  zone.addEventListener('click', (e) => {
    if (e.target === fileInput) return;
    pick();
  });
  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
  });
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const files = Array.from(fileInput.files || []);
      if (files.length) handler(files);
      fileInput.value = '';
    });
  }
  ['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (e) => {
    e.preventDefault();
    zone.classList.add('is-dragover');
  }));
  ['dragleave', 'dragend'].forEach((type) => zone.addEventListener(type, (e) => {
    if (e.target !== zone) return;
    zone.classList.remove('is-dragover');
  }));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-dragover');
    const files = Array.from(e.dataTransfer?.files || []).filter(isPdfFile);
    if (files.length) handler(files);
    else toast('Drop a PDF file here.', { type: 'warn' });
  });
}

export function initGlobalPaste(handler) {
  document.addEventListener('paste', (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const file = items.find((i) => i.type === 'application/pdf');
    if (file) {
      const f = file.getAsFile();
      if (f) handler([f]);
    }
  });
}

export { toast, store };
