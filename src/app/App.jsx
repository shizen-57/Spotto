import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { match, navigate, useRoute } from '../lib/router.js';
import { actions, unreadFor, useApp } from '../lib/store.js';
import { relativeTime } from '../lib/time.js';
import { cx } from '../lib/format.js';
import { Icon, Logo } from '../ui/Icon.jsx';
import { Popover, toast, Toaster } from '../ui/overlay.jsx';
import { CommandPalette } from './CommandPalette.jsx';
import Landing from '../pages/Landing.jsx';
import Explore from '../pages/Explore.jsx';
import SpaceDetail from '../pages/SpaceDetail.jsx';
import Checkout from '../pages/Checkout.jsx';
import Trips from '../pages/Trips.jsx';
import BookingDetail from '../pages/BookingDetail.jsx';
import Saved from '../pages/Saved.jsx';
import Profile from '../pages/Profile.jsx';
import HostOverview from '../host/HostOverview.jsx';
import HostListings from '../host/HostListings.jsx';
import ListingWizard from '../host/ListingWizard.jsx';
import HostListing from '../host/HostListing.jsx';
import Cameras from '../host/Cameras.jsx';
import Reservations from '../host/Reservations.jsx';
import NotFound from '../pages/NotFound.jsx';

const GateConsole = lazy(() => import('../gate/GateConsole.jsx'));
const Tour = lazy(() => import('../tour/Tour.jsx'));

const ROUTES = [
  ['/', Landing],
  ['/explore', Explore],
  ['/space/:id', SpaceDetail],
  ['/book/:id', Checkout],
  ['/trips', Trips],
  ['/trips/:ref', BookingDetail],
  ['/saved', Saved],
  ['/me', Profile],
  ['/host', HostOverview],
  ['/host/listings', HostListings],
  ['/host/new', ListingWizard],
  ['/host/listing/:id', HostListing],
  ['/host/cameras', Cameras],
  ['/host/reservations', Reservations],
  ['/gate', GateConsole],
  ['/tour', Tour],
];

export const WORKSPACES = {
  renter: {
    label: 'Renter', icon: 'search', home: '/explore', blurb: 'Find and book space',
    tabs: [['/explore', 'Explore', 'map'], ['/trips', 'Bookings', 'ticket'], ['/saved', 'Saved', 'heart'], ['/me', 'Profile', 'user']],
  },
  host: {
    label: 'Host', icon: 'warehouse', home: '/host', blurb: 'List space, run your dock',
    tabs: [['/host', 'Overview', 'chart'], ['/host/listings', 'Listings', 'grid'], ['/host/reservations', 'Reservations', 'calendar'], ['/host/cameras', 'Cameras', 'camera']],
  },
  gate: { label: 'Gate', icon: 'barrier', home: '/gate', blurb: 'Verify trucks at the gate', tabs: [] },
  tour: { label: 'Walkthrough', icon: 'play', home: '/tour', blurb: 'One truck, end to end', tabs: [] },
};

export function workspaceFor(path) {
  if (path === '/') return null;
  if (path.startsWith('/host')) return 'host';
  if (path.startsWith('/gate')) return 'gate';
  if (path.startsWith('/tour')) return 'tour';
  return 'renter';
}

function resolve(path) {
  for (const [pattern, Component] of ROUTES) {
    const params = match(pattern, path);
    if (params) return { Component, params };
  }
  return { Component: NotFound, params: {} };
}

function isTabActive(tab, path) {
  if (tab === '/host') return path === '/host';
  if (tab === '/explore') return path === '/explore' || path.startsWith('/space') || path.startsWith('/book');
  return path === tab || path.startsWith(tab + '/');
}

function Notifications({ to }) {
  const st = useApp();
  const items = st.notifications.filter((n) => n.to === to).slice(0, 8);
  const unread = unreadFor(st, to);
  return (
    <Popover className="notif" trigger={({ toggle, open }) => (
      <button className="btn icon ghost bell" aria-label={`Notifications, ${unread} unread`} aria-expanded={open}
        onClick={() => { toggle(); if (!open && unread) setTimeout(() => actions.markRead(to), 1400); }}>
        <Icon name="bell" />
        <AnimatePresence>{unread > 0 && (
          <motion.span className="badge num" key={unread} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 20 }}>{unread}</motion.span>)}
        </AnimatePresence>
      </button>
    )}>
      <div className="notif-head row between"><span className="label">Notifications</span><span className="tiny muted">{items.length ? 'Synced across tabs' : ''}</span></div>
      {items.length === 0 && <p className="muted small notif-empty">Nothing yet. Activity from bookings and the gate lands here.</p>}
      {items.map((n) => (
        <button key={n.id} className={cx('notif-item', !n.read && 'unread')} data-close onClick={() => n.href && navigate(n.href)}>
          <span className="notif-dot" />
          <span className="grow"><strong>{n.title}</strong><span className="muted small">{n.body}</span></span>
          <span className="tiny muted mono">{relativeTime(n.at)}</span>
        </button>
      ))}
    </Popover>
  );
}

function WorkspaceSwitch({ current }) {
  const st = useApp();
  return (
    <Popover trigger={({ toggle, open }) => (
      <button className="ws-switch" onClick={toggle} aria-expanded={open} aria-haspopup="menu">
        <span className="ws-avatar">{current === 'host' ? 'TA' : current === 'gate' ? 'AK' : 'SR'}</span>
        <span className="ws-meta"><span className="label">Workspace</span><strong>{WORKSPACES[current].label}</strong></span>
        <Icon name="chevronDown" size={14} />
      </button>
    )}>
      <p className="label pop-title">Switch workspace</p>
      {Object.entries(WORKSPACES).map(([key, ws]) => (
        <button key={key} className={cx('pop-item', key === current && 'on')} data-close onClick={() => navigate(ws.home)}>
          <span className="pop-icon"><Icon name={ws.icon} /></span>
          <span className="grow"><strong>{ws.label}</strong><span className="muted small">{key === 'renter' ? st.profile.name : key === 'host' ? st.host.name : key === 'gate' ? st.gate.guard : ws.blurb}</span></span>
          {key === current && <Icon name="check" size={16} />}
        </button>
      ))}
      <div className="rule" style={{ margin: '6px 0' }} />
      <button className="pop-item" data-close onClick={() => { actions.reset(); toast('Demo data restored', { icon: 'refresh' }); }}>
        <span className="pop-icon"><Icon name="refresh" /></span><span className="grow"><strong>Reset demo data</strong><span className="muted small">Restore the sample bookings</span></span>
      </button>
      <button className="pop-item" data-close onClick={() => navigate('/')}>
        <span className="pop-icon"><Icon name="door" /></span><span className="grow"><strong>Back to the docks</strong><span className="muted small">Return to the start screen</span></span>
      </button>
    </Popover>
  );
}

function TopBar({ ws, path, onCommand }) {
  const def = WORKSPACES[ws];
  return (
    <header className={cx('topbar', `topbar-${ws}`)}>
      <a href="#/" className="topbar-logo" aria-label="Spotto home"><Logo /></a>
      <nav className="topnav" aria-label={`${def.label} sections`}>
        {def.tabs.map(([href, label, icon]) => {
          const active = isTabActive(href, path);
          return (
            <a key={href} href={'#' + href} className={cx('topnav-link', active && 'on')} aria-current={active ? 'page' : undefined}>
              <Icon name={icon} size={16} />{label}
              {active && <motion.span layoutId="topnav-bar" className="topnav-bar" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            </a>
          );
        })}
      </nav>
      <div className="topbar-right">
        <button className="cmdk-trigger" onClick={onCommand} aria-label="Search or jump to">
          <Icon name="search" size={16} /><span>Search or jump to…</span><span className="kbd">Ctrl</span><span className="kbd">K</span>
        </button>
        <button className="btn icon ghost cmdk-mobile" onClick={onCommand} aria-label="Search"><Icon name="search" /></button>
        <Notifications to={ws === 'host' ? 'host' : 'renter'} />
        <WorkspaceSwitch current={ws} />
      </div>
    </header>
  );
}

function TabBar({ ws, path }) {
  const def = WORKSPACES[ws];
  if (!def.tabs.length) return null;
  return (
    <nav className="tabbar" aria-label={`${def.label} sections`}>
      {def.tabs.map(([href, label, icon]) => {
        const active = isTabActive(href, path);
        return (
          <a key={href} href={'#' + href} className={cx('tabbar-link', active && 'on')} aria-current={active ? 'page' : undefined}>
            {active && <motion.span layoutId="tabbar-pill" className="tabbar-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <Icon name={icon} size={20} /><span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}

export default function App() {
  const route = useRoute();
  const [palette, setPalette] = useState(false);
  const ws = workspaceFor(route.path);
  const { Component, params } = resolve(route.path);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
      else if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName)) { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [route.path]);

  useEffect(() => {
    document.body.classList.toggle('dark-surface', ws === 'gate' || ws === 'tour');
    const titles = { renter: 'Find space', host: 'Host workspace', gate: 'Gate console', tour: 'Walkthrough' };
    document.title = ws ? `${titles[ws]} · Spotto` : 'Spotto — Idle space, moving again';
  }, [ws]);

  const chrome = ws === 'renter' || ws === 'host';
  const page = (
    <Suspense fallback={<div className="page-loading" />}>
      <Component params={params} query={route.query} />
    </Suspense>
  );

  return (
    <>
      {chrome && <TopBar ws={ws} path={route.path} onCommand={() => setPalette(true)} />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={route.path} id="main" className={cx('main', chrome && 'with-chrome', ws && `ws-${ws}`)}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
          {page}
        </motion.main>
      </AnimatePresence>
      {chrome && <TabBar ws={ws} path={route.path} />}
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <Toaster />
    </>
  );
}
