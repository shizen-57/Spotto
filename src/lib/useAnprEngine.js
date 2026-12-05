import { useEffect } from 'react';
import { nextTraffic } from './anpr.js';
import { actions, checkInOpen, getState } from './store.js';

const LEADER_KEY = 'spotto.anpr-leader';
const TAB = Math.random().toString(36).slice(2);

/** Only one open tab drives the demo cameras, so traffic isn't doubled. */
function isLeader() {
  try {
    const [id, ts] = (localStorage.getItem(LEADER_KEY) ?? '').split(':');
    if (id === TAB || !ts || Date.now() - Number(ts) > 15000) {
      localStorage.setItem(LEADER_KEY, `${TAB}:${Date.now()}`);
      return true;
    }
  } catch { return true; }
  return false;
}

/**
 * Runs the demo gate cameras in the background: every few seconds a camera reads the plate
 * of whatever passes, and the store checks booked vehicles in or out automatically.
 */
export function useAnprEngine() {
  useEffect(() => {
    let timer;
    const tick = () => {
      const st = getState();
      if (!st.anpr?.paused && document.visibilityState === 'visible' && isLeader()) {
        const ev = nextTraffic(st, { checkInOpen });
        if (ev) actions.recordSighting(ev);
      }
      timer = setTimeout(tick, 7000 + Math.random() * 7000);
    };
    timer = setTimeout(tick, 4000);
    return () => clearTimeout(timer);
  }, []);
}
