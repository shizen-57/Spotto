import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { cx } from '../lib/format.js';
import { match, navigate, useRoute } from '../lib/router.js';
import { actions, unreadFor, useApp } from '../lib/store.js';
import { relativeTime } from '../lib/time.js';
import { Icon, Logo } from '../ui/Icon.jsx';
import { Popover, toast, Toaster } from '../ui/overlay.jsx';
import { CommandPalette } from './CommandPalette.jsx';
import Home from '../pages/Home.jsx';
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
import Reservations from '../host/Reservations.jsx';
import Cameras from '../host/Cameras.jsx';
import NotFound from '../pages/NotFound.jsx';
import { useAnprEngine } from '../lib/useAnprEngine.js';

const ROUTES = [
  ['/', Home],
  ['/explore', Explore],
  ['/space/:id', SpaceDetail],
  ['/book/:id', Checkout],
  ['/checkout/quote/:ref', Checkout],
  ['/trips', Trips],
  ['/trips/:ref', BookingDetail],
  ['/saved', Saved],
  ['/me', Profile],
  ['/host', HostOverview],
  ['/host/listings', HostListings],
  ['/host/new', ListingWizard],
  ['/host/listing/:id', HostListing],
  ['/host/reservations', Reservations],
  ['/host/cameras', Cameras],
  ['/host/me', (props) => <Profile {...props} role="host" />],
];

export const WORKSPACES = {
  renter: {
    label: 'Renting', home: '/',
    tabs: [['/', 'Home', 'home'], ['/explore', 'Explore', 'map'], ['/trips', 'Bookings', 'ticket'], ['/saved', 'Saved', 'heart']],
    mobile: [['/', 'Home', 'home'], ['/explore', 'Explore', 'map'], ['/trips', 'Bookings', 'ticket'], ['/saved', 'Saved', 'heart'], ['/me', 'Profile', 'user']],
  },
  host: {
    label: 'Hosting', home: '/host',
    tabs: [['/host', 'Overview', 'chart'], ['/host/listings', 'Listings', 'grid'], ['/host/reservations', 'Reservations', 'calendar'], ['/host/cameras', 'AI & cameras', 'camera']],
    mobile: [['/host', 'Overview', 'chart'], ['/host/listings', 'Listings', 'grid'], ['/host/reservations', 'Bookings', 'calendar'], ['/host/cameras', 'Cameras', 'camera'], ['/host/me', 'Profile', 'user']],
  },
};

const workspaceFor = (path) => (path.startsWith('/host') ? 'host' : 'renter');

function resolve(path) {
  for (const [pattern, Component] of ROUTES) {
    const params = match(pattern, path);
    if (params) return { Component, params };
  }
  return { Component: NotFound, params: {} };
}

function isTabActive(tab, path) {
  if (tab === '/' || tab === '/host') return path === tab;
  if (tab === '/explore') return path === '/explore' || path.startsWith('/space') || path.startsWith('/book') || path.startsWith('/checkout');
  return path === tab || path.startsWith(tab + '/');
}

function Notifications({ to }) {
  const st = useApp();
  const items = st.notifications.filter((n) => n.to === to).slice(0, 8);
  const unread = unreadFor(st, to);
  return (
    <Popover className="notif" trigger={({ toggle, open }) => (
      <button className="btn icon ghost bell" aria-label={`Notifications, ${unread} unread`} aria-expanded={open}
        onClick={() => { toggle(); if (!open && unread) setTimeout(() => actions.markRead(to), 1200); }}>
        <Icon name="bell" />
        {unread > 0 && <span className="badge num">{unread}</span>}
      </button>
    )}>
      <div className="notif-head"><span className="h3">Notifications</span></div>
      {items.length === 0 && <p className="muted small notif-empty">Nothing yet. Booking updates appear here.</p>}
      {items.map((n) => (
        <button key={n.id} className={cx('notif-item', !n.read && 'unread')} data-close onClick={() => n.href && navigate(n.href)}>
          <span className="notif-dot" />
          <span className="grow"><strong>{n.title}</strong><span className="muted small">{n.body}</span></span>
          <span className="tiny muted">{relativeTime(n.at)}</span>
        </button>
      ))}
    </Popover>
  );
}

function ProfileMenu({ ws }) {
  const st = useApp();
  const initials = (ws === 'host' ? st.host.name : st.profile.name).split(' ').map((p) => p[0]).slice(0, 2).join('');
  return (
    <Popover trigger={({ toggle, open }) => (
      <button className="avatar-btn" onClick={toggle} aria-expanded={open} aria-haspopup="menu" aria-label="Account menu">
        <span className="avatar">{initials}</span>
      </button>
    )}>
      <div className="menu-who">
        <span className="avatar lg">{initials}</span>
        <div><strong>{ws === 'host' ? st.host.name : st.profile.name}</strong><span className="muted small">{ws === 'host' ? 'Hosting' : st.profile.company}</span></div>
      </div>
      <div className="rule" />
      <button className="pop-item" data-close onClick={() => navigate(ws === 'host' ? '/host/me' : '/me')}><Icon name="user" /><span className="grow">{ws === 'host' ? 'Owner profile' : 'Profile and vehicles'}</span></button>
      <button className="pop-item" data-close onClick={() => navigate(ws === 'host' ? '/host/reservations' : '/trips')}><Icon name="ticket" /><span className="grow">{ws === 'host' ? 'Incoming bookings' : 'My bookings'}</span></button>
      {ws === 'host'
        ? <button className="pop-item" data-close onClick={() => navigate('/')}><Icon name="search" /><span className="grow">Switch to renting</span></button>
        : <button className="pop-item" data-close onClick={() => navigate('/host')}><Icon name="warehouse" /><span className="grow">Switch to hosting</span></button>}
      <div className="rule" />
      <button className="pop-item" data-close onClick={() => { actions.reset(); toast('Demo data restored', { icon: 'refresh' }); }}><Icon name="refresh" /><span className="grow">Reset demo data</span></button>
    </Popover>
  );
}

function TopBar({ ws, path, onCommand }) {
  const def = WORKSPACES[ws];
  return (
    <header className="topbar">
      <a href={'#' + def.home} className="topbar-logo" aria-label="Spotto home"><Logo /></a>
      {ws === 'host' && <span className="ws-pill">Hosting</span>}
      <nav className="topnav" aria-label="Main">
        {def.tabs.map(([href, label]) => {
          const active = isTabActive(href, path);
          return (
            <a key={href} href={'#' + href} className={cx('topnav-link', active && 'on')} aria-current={active ? 'page' : undefined}>
              {label}
              {active && <motion.span layoutId="topnav-bar" className="topnav-bar" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            </a>
          );
        })}
      </nav>
      <div className="topbar-right">
        <button className="cmdk-trigger" onClick={onCommand} aria-label="Search">
          <Icon name="search" size={16} /><span>Search</span><span className="kbd">Ctrl K</span>
        </button>
        <button className="btn icon ghost cmdk-mobile" onClick={onCommand} aria-label="Search"><Icon name="search" /></button>
        {ws === 'renter'
          ? <button className="btn ghost sm host-link" onClick={() => navigate('/host')}>List your space</button>
          : <button className="btn ghost sm host-link" onClick={() => navigate('/')}>Switch to renting</button>}
        <Notifications to={ws === 'host' ? 'host' : 'renter'} />
        <ProfileMenu ws={ws} />
      </div>
    </header>
  );
}

function TabBar({ ws, path }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {WORKSPACES[ws].mobile.map(([href, label, icon]) => {
        const active = isTabActive(href, path);
        return (
          <a key={href} href={'#' + href} className={cx('tabbar-link', active && 'on')} aria-current={active ? 'page' : undefined}>
            <Icon name={icon} size={21} /><span>{label}</span>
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
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Gate cameras read plates and check booked vehicles in and out on their own.
  useAnprEngine();

  // Release holds whose renter never arrived.
  useEffect(() => {
    actions.expireHolds();
    const id = setInterval(actions.expireHolds, 20000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [route.path]);
  useEffect(() => { document.title = ws === 'host' ? 'Hosting · Spotto' : 'Spotto · Find space in Dhaka'; }, [ws]);

  return (
    <>
      <TopBar ws={ws} path={route.path} onCommand={() => setPalette(true)} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={route.path} id="main" className={cx('main', `ws-${ws}`)}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <Component params={params} query={route.query} />
        </motion.main>
      </AnimatePresence>
      <TabBar ws={ws} path={route.path} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <Toaster />
    </>
  );
}
