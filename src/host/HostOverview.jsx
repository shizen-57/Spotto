import { useMemo, useState } from 'react';
import { EARNINGS_HISTORY } from '../lib/data.js';
import { renterName } from '../lib/booking.js';
import { taka } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { freeNow, isLive, spaceById, useApp } from '../lib/store.js';
import { addDays, dayKey, relativeTime, shortDate } from '../lib/time.js';
import { Icon } from '../ui/Icon.jsx';
import { Sheet } from '../ui/overlay.jsx';
import { BookingSummary, EarningsChart, TodayBoard } from './widgets.jsx';
import './host.css';

export default function HostOverview() {
  const st = useApp();
  const [picked, setPicked] = useState(null);
  const today = dayKey();
  const mine = st.spaces.filter((s) => s.host === 'you');
  const myIds = new Set(mine.map((s) => s.id));
  const incoming = st.bookings.filter((b) => myIds.has(b.spaceId) && isLive(b));
  const hourlySpaces = mine.filter((s) => s.hourly);
  const [boardId, setBoardId] = useState(hourlySpaces[0]?.id);
  const board = spaceById(st, boardId) ?? hourlySpaces[0];
  const todays = incoming.filter((b) => b.kind === 'hourly' && b.date === today && b.spaceId === board?.id);
  const requests = incoming.filter((b) => b.kind === 'request' && ['requested', 'accepted'].includes(b.status));
  const priced = requests.filter((b) => b.status === 'requested').length;
  const accepted = requests.filter((b) => b.status === 'accepted').length;
  const aiAlert = st.notifications.find((n) => n.to === 'host' && n.kind === 'ai' && !n.read);

  const kpis = useMemo(() => {
    const week = Date.now() - 7 * 86400000;
    const earned = incoming.filter((b) => (b.endedAt ?? b.paidAt ?? b.createdAt) > week && b.total).reduce((s, b) => s + (b.subtotal ?? 0), 0);
    const active = incoming.filter((b) => b.status === 'active').length;
    const due = incoming.filter((b) => b.status === 'held' && ((b.kind === 'hourly' && b.date === today) || (b.kind === 'monthly' && b.start === today))).length;
    return { earned, active, due };
  }, [incoming, today]);

  const series = [...EARNINGS_HISTORY.slice(0, -1), EARNINGS_HISTORY.at(-1) + kpis.earned];
  const labels = series.map((_, i) => `Week of ${shortDate(addDays(today, (i - series.length + 1) * 7))}`);
  const activity = st.notifications.filter((n) => n.to === 'host').slice(0, 6);
  const free = board ? freeNow(st, board) : null;

  return (
    <div className="page host">
      <header className="page-head">
        <div><h1 className="h1">Hello, {st.host.name.split(' ')[0]}</h1><p className="muted">{mine.length} listings · {mine.filter((s) => s.status === 'live').length} live</p></div>
        <button className="btn signal" onClick={() => navigate('/host/new')}><Icon name="plus" />List a space</button>
      </header>

      {requests.length > 0 && (
        <button className="alert-strip" onClick={() => navigate('/host/reservations?tab=requests')}>
          <span className="alert-strip-icon"><Icon name="info" /></span>
          <span className="grow"><strong>{priced && accepted ? `${priced} need${priced === 1 ? 's' : ''} a price · ${accepted} accepted` : priced ? (priced === 1 ? '1 storage request needs a price' : `${priced} storage requests need a price`) : `${accepted} accepted quote${accepted === 1 ? '' : 's'} waiting for first payment`}</strong>
            <span className="small"> · {renterName(requests[0], st)} wants {spaceById(st, requests[0].spaceId).name}</span></span>
          <span className="btn sm">{priced ? 'Reply' : 'View'}</span>
        </button>
      )}

      {aiAlert && (
        <button className="alert-strip ai-alert" onClick={() => navigate('/host/cameras')}>
          <span className="alert-strip-icon"><Icon name="sparkle" /></span>
          <span className="grow"><strong>AI assistant</strong><span className="small"> · {aiAlert.body}</span></span>
          <span className="btn sm">Review</span>
        </button>
      )}

      <section className="stat-tiles">
        <div className="stat-tile"><span className="label">Earned this week</span><strong className="display">{taka(kpis.earned)}</strong><span className="muted tiny">before commission</span></div>
        <div className="stat-tile"><span className="label">In use now</span><strong className="display">{kpis.active}</strong><span className="muted tiny">sessions with the meter running</span></div>
        <div className="stat-tile"><span className="label">Arrivals still due today</span><strong className="display">{kpis.due}</strong><span className="muted tiny">held spots, released after 30 min</span></div>
        <div className="stat-tile"><span className="label">Requests waiting</span><strong className="display">{requests.length}</strong><span className="muted tiny">open storage and containers</span></div>
      </section>

      {board && (
        <section className="section">
          <div className="section-head">
            <div><h2 className="h2">Today at {board.name}</h2><p className="small muted">{free != null ? `${free} of ${board.capacity} free now` : ''}</p></div>
            <div className="row wrap">
              {hourlySpaces.length > 1 && (
                <select className="field" style={{ height: 34, width: 'auto' }} value={board.id} onChange={(e) => setBoardId(Number(e.target.value))} aria-label="Space">
                  {hourlySpaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              )}
              <button className="btn ghost sm" onClick={() => navigate(`/host/listing/${board.id}?tab=availability`)}><Icon name="calendar" size={15} />Opening hours</button>
            </div>
          </div>
          <TodayBoard space={board} bookings={todays} onPick={setPicked} from={Math.max(0, board.hourly.opens - 1)} to={Math.min(24, board.hourly.closes + 1)} />
          <p className="tiny muted" style={{ marginTop: 8 }}>Striped: spot held, waiting for arrival. Green: meter running. Grey: finished.</p>
        </section>
      )}

      <div className="host-split section">
        <section className="panel host-panel">
          <div className="section-head"><div><h2 className="h2">Earnings</h2><p className="small muted">Last 12 weeks, sample history plus this week’s bookings</p></div></div>
          <EarningsChart series={series} labels={labels} />
        </section>
        <section className="panel host-panel">
          <div className="section-head"><h2 className="h2">Recent activity</h2></div>
          <ul className="activity">
            {activity.map((n) => (
              <li key={n.id}>
                <button onClick={() => n.href && navigate(n.href)}>
                  <span className={n.read ? 'act-dot' : 'act-dot unread'} />
                  <span className="grow"><strong>{n.title}</strong><span className="small muted">{n.body}</span></span>
                  <span className="tiny muted">{relativeTime(n.at)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Sheet open={!!picked} onClose={() => setPicked(null)} title="Booking" eyebrow={picked ? spaceById(st, picked.spaceId).name : ''} width={460}>
        {picked && <BookingSummary b={st.bookings.find((x) => x.ref === picked.ref) ?? picked} space={spaceById(st, picked.spaceId)} renter={renterName(picked, st)} />}
      </Sheet>
    </div>
  );
}
