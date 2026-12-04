import { useSyncExternalStore } from 'react';

// Hash routing keeps deep links working on any static host without rewrites.

function read() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [path, search = ''] = raw.split('?');
  return { path: path.replace(/\/+$/, '') || '/', query: Object.fromEntries(new URLSearchParams(search)), raw };
}

let current = read();
const listeners = new Set();

window.addEventListener('hashchange', () => {
  current = read();
  for (const listener of listeners) listener();
});

export function useRoute() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => current);
}

export function navigate(to, { replace = false } = {}) {
  const target = '#' + to;
  if (window.location.hash === target) return;
  if (replace) {
    window.history.replaceState(null, '', target);
    current = read();
    for (const listener of listeners) listener();
  } else {
    window.location.hash = to;
  }
}

export function setQuery(patch) {
  const next = { ...current.query, ...patch };
  for (const key of Object.keys(next)) if (next[key] === '' || next[key] == null) delete next[key];
  const qs = new URLSearchParams(next).toString();
  navigate(current.path + (qs ? '?' + qs : ''), { replace: true });
}

export function match(pattern, path) {
  const a = pattern.split('/');
  const b = path.split('/');
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

let inAppSteps = 0;
window.addEventListener('hashchange', () => { inAppSteps += 1; });

export function back(fallback = '/') {
  if (inAppSteps > 0) {
    inAppSteps -= 2; // the resulting hashchange adds one back
    window.history.back();
  } else navigate(fallback);
}
