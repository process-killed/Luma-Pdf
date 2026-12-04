/**
 * A gentle "stay in touch" nudge.
 *
 * Rules it follows, on purpose:
 *  - it never blocks anything, never covers the document, and has no countdown;
 *  - it appears at most once every two weeks, and only after you have actually used the app;
 *  - "Not now" snoozes it, "Don't show again" removes it for good;
 *  - it is dismissible with Escape and fully keyboard accessible.
 */
import { SOCIAL } from '../config.js';
import { icon } from './icons.js';

const KEY = 'luma.join';
const DAY = 86400000;

function readState() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}
function writeState(patch) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...readState(), ...patch })); } catch { /* private mode */ }
}

export function shouldOfferNudge(now = Date.now()) {
  const state = readState();
  if (state.never) return false;
  if (state.snoozedUntil && now < state.snoozedUntil) return false;
  if (state.lastShown && now - state.lastShown < SOCIAL.nudge.cooldownDays * DAY) return false;
  return true;
}

export function mountJoinNudge({ host = document.body, onDismiss } = {}) {
  if (document.querySelector('.join-nudge')) return null;
  if (!shouldOfferNudge()) return null;

  const card = document.createElement('aside');
  card.className = 'join-nudge';
  card.setAttribute('role', 'complementary');
  card.setAttribute('aria-label', 'Follow the project');
  card.innerHTML = `
    <button class="join-close" data-act="close" aria-label="Dismiss">${icon('x', 'icon-sm')}</button>
    <div class="join-head">
      <span class="join-mark">${icon('star', 'icon-sm')}</span>
      <div>
        <strong>Built by one person, in the open</strong>
        <p>Luma PDF has no account, no ads and no server. Follow along on GitHub or say hello on Telegram — that is how bugs get fixed.</p>
      </div>
    </div>
    <div class="join-actions">
      <a class="btn btn-primary btn-sm" href="${SOCIAL.telegram.url}" target="_blank" rel="noopener noreferrer">${icon('link', 'icon-sm')} Join Telegram</a>
      <a class="btn btn-outline btn-sm" href="${SOCIAL.github.url}" target="_blank" rel="noopener noreferrer">${icon('code', 'icon-sm')} GitHub</a>
      <button class="btn btn-ghost btn-sm" data-act="later">Not now</button>
      <button class="join-never" data-act="never">Don't show this again</button>
    </div>`;

  host.append(card);
  writeState({ lastShown: Date.now() });
  requestAnimationFrame(() => card.dataset.ready = 'true');

  const close = (permanent = false) => {
    writeState(permanent ? { never: true } : { snoozedUntil: Date.now() + SOCIAL.nudge.cooldownDays * DAY });
    card.dataset.ready = 'false';
    setTimeout(() => card.remove(), 220);
    document.removeEventListener('keydown', onKey);
    onDismiss?.(permanent);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(false); };
  document.addEventListener('keydown', onKey);

  card.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'close' || act === 'later') close(false);
    else if (act === 'never') close(true);
  });

  return card;
}

/**
 * Wait until the reader has actually spent time in the app before offering anything.
 * Returns a cancel function.
 */
export function scheduleJoinNudge({ delayMs = SOCIAL.nudge.delayMs } = {}) {
  if (!shouldOfferNudge()) return () => {};
  let done = false;
  const fire = () => { if (!done) { done = true; mountJoinNudge(); } };
  const timer = setTimeout(fire, delayMs);
  // A second visit is a stronger signal than a long first one: show it sooner.
  const state = readState();
  if (state.visits > 1) { clearTimeout(timer); setTimeout(fire, 8000); }
  writeState({ visits: (state.visits || 0) + 1 });
  return () => { done = true; clearTimeout(timer); };
}
