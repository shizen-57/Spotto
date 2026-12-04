import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { EARNINGS_HISTORY, FACILITIES } from '../lib/data.js';
import { cx, taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { dayAvailability, isActive, occupancy, spaceById, useApp } from '../lib/store.js';
import { addDays, dayKey, relativeTime, shortDate, slotLabel } from '../lib/time.js';
import { Ticker } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Sheet } from '../ui/overlay.jsx';
import { BookingSummary, DockBoard, EarningsChart } from './widgets.jsx';
import './host.css';

export default function HostOverview() {
  const st = useApp();
  const [picked, setPicked] = useState(null);
  const today = dayKey();
  const mine = st.spaces.filter((s) => s.host === 'you');
  const myIds = new Set(mine.map((s) => s.id));
  const incoming = st.bookings.filter((b) => myIds.has(b.spaceId) && isActive(b));
  const dock = mine.find((s) => s.hourly && s.type === 'Loading Bay') ?? mine.find((s) => s.hourly);
  const todays = incoming.filter((b) => b.kind === 'hourly' && b.date === today && b.spaceId === dock?.id);

  const kpis = useMemo(() => {
    const weekRevenue = incoming.filter((b) => b.createdAt > Date.now() - 7 * 86400000).reduce((s, b) => s + b.subtotal, 0);
    const avail = dock ? [...dayAvailability(st, dock, today)].filter((c) => c === '1').length * dock.capacity : 0;
    const occ = dock ? occupancy(st, dock.id, today).reduce((s, n) => s + n, 0) : 0;
    const arrivals = todays.filter((b) => b.status === 'confirmed' || b.status === 'arriving').length;
    return { weekRevenue, util: avail ? Math.round((occ / avail) * 100) : 0, arrivals, published: avail / 2, onSite: todays.filter((b) => b.status === 'on-site').length };
  }, [st, incoming, dock, todays, today]);

  const series = [...EARNINGS_HISTORY.slice(0, -1), EARNINGS_HISTORY.at(-1) + kpis.weekRevenue];
  const labels = series.map((_, i) => `Week of ${shortDate(addDays(today, (i - series.length + 1) * 7))}`);
  const newAlerts = st.alerts.filter((a) => a.status === 'new');
  const activity = st.notifications.filter((n) => n.to === 'host').slice(0, 6);
  const facility = FACILITIES[st.host.facility];
  const hour = new Date().getHours();

  return (
    <div className="page host">
      <header className="page-head">
        <div>
          <span className="label">{facility ? `${facility.name} · ${facility.area}` : 'No facility linked'}</span>
          <h1 className="h1">Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, {st.host.name.split(' ')[0]}.</h1>
        </div>
        <div className="row wrap">
          <button className="btn ghost" onClick={() => window.open('#/gate', '_blank')}><Icon name="barrier" />Gate console</button>
          <button className="btn signal" onClick={() => navigate('/host/new')}><Icon name="plus" />List a space</button>
        </div>
      </header>

      {newAlerts.length > 0 && (
        <motion.button className="alert-strip" onClick={() => navigate(`/host/cameras?alert=${newAlerts[0].id}`)} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <span className="alert-strip-icon"><Icon name="camera" /></span>
          <span className="grow"><strong>{newAlerts.length === 1 ? 'A camera spotted an idle space' : `${newAlerts.length} camera alerts need review`}</strong>
            <span className="small"> · {spaceById(st, newAlerts[0].spaceId).name} looks free {slotLabel(newAlerts[0].from)}–{slotLabel(newAlerts[0].to)}. Publish it?</span></span>
          <span className="btn sm">Review<Icon name="arrow" size={15} /></span>
        </motion.button>
      )}

      <section className="stat-tiles">
        <div className="stat-tile"><span className="label">Bookings this week</span><strong className="display"><Ticker value={kpis.weekRevenue} format={taka} /></strong><span className="delta up">▲ gross, before commission</span></div>
        <div className="stat-tile"><span className="label">Dock use today</span><strong className="display"><Ticker value={kpis.util} />%</strong><span className="muted tiny">used ÷ published bay-hours</span></div>
        <div className="stat-tile"><span className="label">Arrivals still due</span><strong className="display"><Ticker value={kpis.arrivals} /></strong><span className="muted tiny">{kpis.onSite} truck{kpis.onSite === 1 ? '' : 's'} on site now</span></div>
        <div className="stat-tile"><span className="label">Published today</span><strong className="display"><Ticker value={kpis.published} />h</strong><span className="muted tiny">across {dock?.capacity ?? 0} bookable bays</span></div>
      </section>

      {dock && (
        <section className="section">
          <div className="section-head">
            <div><span className="label">Live · {shortDate(today)}</span><h2 className="h2">Dock board · {dock.name}</h2></div>
            <div className="row">
              <button className="btn ghost sm" onClick={() => navigate(`/host/listing/${dock.id}?tab=availability`)}><Icon name="calendar" />Paint availability</button>
              <button className="btn ghost sm" onClick={() => navigate('/host/reservations')}>All reservations<Icon name="arrow" size={15} /></button>
            </div>
          </div>
          <DockBoard space={dock} bookings={todays} onPick={setPicked} from={Math.max(0, (dock.hourly?.opens ?? 6) - 1)} to={Math.min(24, (dock.hourly?.closes ?? 22) + 1)} />
        </section>
      )}

      <div className="host-split section">
        <section className="panel host-panel">
          <div className="section-head"><div><span className="label">Last 12 weeks · sample history + live bookings</span><h2 className="h2">Revenue</h2></div></div>
          <EarningsChart series={series} labels={labels} />
        </section>
        <section className="panel host-panel">
          <div className="section-head"><div><span className="label">Synced from every tab</span><h2 className="h2">Activity</h2></div></div>
          <ul className="activity">
            {activity.map((n, i) => (
              <motion.li key={n.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <button onClick={() => n.href && navigate(n.href)}>
                  <span className={cx('act-dot', !n.read && 'unread')} />
                  <span className="grow"><strong>{n.title}</strong><span className="small muted">{n.body}</span></span>
                  <span className="tiny muted mono">{relativeTime(n.at)}</span>
                </button>
              </motion.li>
            ))}
          </ul>
        </section>
      </div>

      <section className="section impact">
        <div><span className="label">SDG 9.4 · what a pilot would measure</span><h2 className="h2">Measure the impact, not just the bookings</h2></div>
        <div className="impact-grid">
          {[
            ['Queue wait', 'Minutes from joining the queue to reaching the dock', 'clock'],
            ['Engine-on idle', 'Observed idle minutes per completed truck visit', 'truck'],
            ['Dock use', 'Used dock-hours ÷ available dock-hours', 'chart'],
            ['Gate verification', 'Manual vs scan-assisted time and exact plate reads', 'scan'],
          ].map(([t, d, icon]) => (
            <div key={t} className="impact-item"><Icon name={icon} size={20} /><strong>{t}</strong><span className="small muted">{d}</span></div>
          ))}
        </div>
        <p className="tiny muted">Figures in this prototype are simulated. A pilot would compare similar shifts at the same facility and report dates, sample sizes and data sources.</p>
      </section>

      <Sheet open={!!picked} onClose={() => setPicked(null)} title="Reservation" eyebrow={picked ? spaceById(st, picked.spaceId).name : ''} width={460}>
        {picked && <>
          <BookingSummary b={st.bookings.find((x) => x.ref === picked.ref) ?? picked} space={spaceById(st, picked.spaceId)} />
          <button className="btn block" style={{ marginTop: 18 }} onClick={() => window.open('#/gate', '_blank')}><Icon name="barrier" />Open at the gate</button>
        </>}
      </Sheet>
    </div>
  );
}
