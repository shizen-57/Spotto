import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { facility, initialDemo, normalizePlate, readDemo, samplePlate, storageKey, windowLabel, windows } from './demo.js';
import './styles.css';

const routes = ['owner', 'renter', 'booking', 'gate', 'visits', 'map'];
const currentPage = () => routes.find((name) => '#' + name === location.hash) || 'welcome';

function Brand() {
  return <a className="brand" href="#" aria-label="Spotto home">
    <svg viewBox="0 0 32 40" aria-hidden="true"><path fill="currentColor" d="M16 1C7 1 1 8 1 16c0 8 8 16 11 19l4-5-5-6C8 20 7 18 7 15a9 9 0 0 1 18 0c0 3-1 5-4 9l-5 6 4 5c3-3 11-11 11-19C31 8 25 1 16 1Z"/><path fill="currentColor" d="m16 29 6 6-6 5-6-5z"/></svg>
    Spotto
  </a>;
}

function Action({ to, children, secondary = false }) {
  return <a className={secondary ? 'cta outline' : 'cta'} href={to}>{children}</a>;
}

function Heading({ label, title, children }) {
  return <header className="pagehead">
    <p className="small muted">{label}</p><h1 tabIndex="-1">{title}</h1>
    {children && <p className="muted">{children}</p>}
  </header>;
}

function Welcome() {
  return <>
    <section className="hero">
      <div>
        <p className="small bold">Factory logistics · Round 1 prototype</p>
        <h1 tabIndex="-1">Space that<br />moves your<br /><span className="mark">business</span></h1>
        <p>Open idle docks, schedule truck arrivals, and verify access at the gate.</p>
      </div>
      <img src="/art/hero.webp" alt="" />
    </section>
    <div className="entry-actions">
      <Action to="#owner">Continue as owner</Action>
      <Action to="#renter" secondary>Continue as renter</Action>
    </div>
    <section className="card pad intro-card">
      <h2>One truck through a Gazipur factory</h2>
      <p className="muted">Start as owner to publish bays, switch to renter to book a slot, then return to the facility gate to verify the visit.</p>
      <Action to="#owner">Start factory demo</Action>
    </section>
  </>;
}

function RoleNav({ page }) {
  const owner = ['owner', 'gate', 'visits'].includes(page);
  const links = owner
    ? [['owner', 'Availability'], ['gate', 'Gate display'], ['visits', 'Completed visits']]
    : [['renter', 'Find a slot'], ['booking', 'My booking'], ['map', 'Map preview']];
  return <nav className="role-nav" aria-label={owner ? 'Owner workspace' : 'Renter workspace'}>
    {links.map(([path, label]) => <a key={path} href={'#' + path} aria-current={page === path ? 'page' : undefined}>{label}</a>)}
  </nav>;
}

function Facility({ art = 'loading-bay' }) {
  return <div className="facility card pad">
    <img src={'/art/' + art + '.webp'} alt="" />
    <div>
      <h2>{facility}</h2>
      <p className="muted small">Gazipur · Fictional sample facility</p>
      <p className="muted small">AI-generated category illustration</p>
    </div>
  </div>;
}

function Owner({ demo, onPublish }) {
  return <>
    <Heading label="Owner workspace · Facility manager" title="Publish approved dock capacity">
      Hold one of three docks for company trucks and choose which external arrival windows renters can book.
    </Heading>
    <Facility />
    <form className="card pad section" onSubmit={(event) => {
      event.preventDefault();
      onPublish(new FormData(event.currentTarget).getAll('slot'));
    }}>
      <h2>Sample shift</h2>
      <div className="amountrow"><span>Bay 1</span><strong>Held for company trucks</strong></div>
      <fieldset>
        <legend className="bold">External arrival windows · Dhaka time</legend>
        {windows.map((slot) => {
          const reserved = demo.booking?.slotId === slot.id;
          return <label className="choice" key={slot.id}>
            <input type="checkbox" name="slot" value={slot.id} defaultChecked={demo.ownerPublished ? demo.published.includes(slot.id) : true} disabled={reserved} />
            <span><strong>{slot.bay}</strong> · {windowLabel(slot)}</span>
            {reserved && <span className="tag">Reserved</span>}
          </label>;
        })}
      </fieldset>
      <button className="cta" type="submit">Publish selected windows</button>
    </form>
    {demo.ownerPublished && <div className="card pad section">
      <h2>Renter availability</h2>
      <p className="muted">{demo.published.filter((id) => id !== demo.booking?.slotId).length} open sample windows. Bay 1 remains private.</p>
      <div className="actions"><Action to="#renter">Switch to renter</Action></div>
    </div>}
  </>;
}

function Renter({ demo, onLoad, onBook }) {
  const [requested, setRequested] = useState('10:00');
  const [picked, setPicked] = useState('');
  const [error, setError] = useState('');
  const candidates = windows.filter((slot) => demo.published.includes(slot.id) && slot.start >= requested);
  const chosen = candidates.find((slot) => slot.id === picked) || candidates[0];

  function reserve(event) {
    event.preventDefault();
    const plate = new FormData(event.currentTarget).get('plate').trim();
    if (!normalizePlate(plate)) {
      setError('Enter a sample vehicle registration.');
      return;
    }
    if (chosen) onBook(chosen, plate);
  }

  return <>
    <Heading label="Renter workspace · Logistics dispatcher" title="Find a truck arrival slot">
      Book an owner-approved loading bay at {facility}.
    </Heading>
    <Facility art="truck-yard" />
    {demo.booking ? <section className="card pad section">
      <h2>Sample visit booked</h2><p className="muted">Open the pass to continue through the facility gate.</p>
      <div className="actions"><Action to="#booking">Open my booking</Action></div>
    </section> : !demo.published.length ? <section className="card pad section">
      <h2>No open windows</h2>
      <p className="muted">{demo.ownerPublished ? 'The owner has withdrawn the unbooked windows.' : 'Switch to owner to publish capacity, or try the renter flow with pre-approved sample windows.'}</p>
      <div className="actions">
        {!demo.ownerPublished && <button type="button" className="cta" onClick={onLoad}>Load sample availability</button>}
        <Action to="#owner" secondary>Open owner workspace</Action>
      </div>
    </section> : <form className="card pad section" onSubmit={reserve}>
      <label className="fieldlabel" htmlFor="requested">Earliest arrival · Dhaka time</label>
      <select className="field" id="requested" value={requested} onChange={(event) => {
        setRequested(event.target.value);
        setPicked('');
      }}>
        {windows.map((slot) => <option key={slot.id}>{slot.start}</option>)}
      </select>
      {chosen ? <>
        <fieldset>
          <legend className="bold">Owner-approved windows</legend>
          {candidates.map((slot, index) => <label className="choice" key={slot.id}>
            <input type="radio" name="booking-slot" checked={chosen.id === slot.id} onChange={() => setPicked(slot.id)} />
            <span><strong>{slot.bay}</strong> · {windowLabel(slot)}</span>
            <span className="tag">{index === 0 ? 'Earliest available' : 'Alternative'}</span>
          </label>)}
        </fieldset>
        <div className="amountrow"><span>Sample rate · 1 hour</span><strong>৳850</strong></div>
        <label className="fieldlabel" htmlFor="plate">Vehicle registration</label>
        <input className="field" id="plate" name="plate" defaultValue={samplePlate} maxLength="32" required />
        <p className="small muted">Use a fictional plate. This reservation uses a simulated payment.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="cta" type="submit">Confirm sample reservation</button>
      </> : <p className="muted">No published window starts at or after {requested}. Try an earlier time.</p>}
    </form>}
    <div className="actions"><Action to="/marketplace.html" secondary>Browse the wider marketplace</Action></div>
  </>;
}

function VisitDetails({ booking, slot }) {
  return <dl className="facts">
    <div><dt>Booking reference</dt><dd>{booking.ref}</dd></div>
    <div><dt>Approved window</dt><dd>{slot.bay} · {windowLabel(slot)}</dd></div>
    <div><dt>Booked plate</dt><dd>{booking.plate}</dd></div>
    {booking.checkIn && <div><dt>Check-in</dt><dd>{booking.checkIn}</dd></div>}
    {booking.checkOut && <div><dt>Check-out</dt><dd>{booking.checkOut}</dd></div>}
  </dl>;
}

function Booking({ booking, slot, onArrive }) {
  return <>
    <Heading label="Renter workspace · Driver pass" title="My booking">Sample visit · Dhaka time</Heading>
    {!booking ? <div className="card pad"><p>No sample booking yet.</p><div className="actions"><Action to="#renter">Find a slot</Action></div></div>
      : <section className="card pad">
        <h2>{facility}</h2><VisitDetails booking={booking} slot={slot} />
        <p className="tag">{booking.checkOut ? 'Completed' : booking.checkIn ? 'Checked in' : booking.arrived ? 'Awaiting gate review' : 'Confirmed (demo)'}</p>
        <div className="actions">{booking.arrived
          ? <Action to={booking.checkOut ? '#visits' : '#gate'}>{booking.checkOut ? 'View completed visit' : 'Open gate display'}</Action>
          : <button type="button" className="cta" onClick={onArrive}>Present pass at sample gate</button>}</div>
        {!booking.arrived && <p className="small muted">This simulates opening the facility’s QR gate sticker.</p>}
      </section>}
  </>;
}

function Gate({ booking, slot, onCheckIn, onCheckOut }) {
  const [review, setReview] = useState('');
  const [error, setError] = useState('');

  function chooseReview(next) {
    setReview(next);
    setError('');
  }

  function confirm(event) {
    event.preventDefault();
    const observed = new FormData(event.currentTarget).get('observed');
    if (normalizePlate(observed) !== normalizePlate(booking.plate)) {
      setError('Plate mismatch. Recheck the physical plate and booking before recording entry.');
      return;
    }
    onCheckIn(slot.arrival);
  }

  return <>
    <Heading label="Owner workspace · Security staff" title="Facility gate display">
      {facility} · Gazipur · Simulated gate events in Dhaka time
    </Heading>
    {!booking?.arrived ? <section className="card pad">
      <h2>No truck awaiting review</h2><p className="muted">Present a confirmed booking at this sample gate to begin verification.</p>
      <div className="actions"><Action to={booking ? '#booking' : '#renter'}>{booking ? 'Open driver pass' : 'Open renter workspace'}</Action></div>
    </section> : <div className="gate-layout">
      <section className="card pad">
        <h2>Truck visit</h2><VisitDetails booking={booking} slot={slot} />
        <p className="tag">{booking.checkOut ? 'Completed' : booking.checkIn ? 'Checked in' : 'Awaiting review'}</p>
      </section>
      <section className="card pad">
        {booking.checkOut ? <><h2>Visit complete</h2><div className="actions"><Action to="#visits">Review completed visit</Action></div></>
          : booking.checkIn ? <>
            <h2>Record departure</h2><p className="muted">Sample departure at {slot.departure}.</p>
            <div className="actions"><button className="cta" onClick={() => onCheckOut(slot.departure)}>Confirm check-out</button></div>
          </> : <>
            <h2>Verify plate at {slot.arrival}</h2>
            <p className="muted">The sample arrival is within the approved window. Compare the physical plate before approving entry.</p>
            <div className="actions">
              <button className="cta" onClick={() => chooseReview('clear')}>Scan sample plate</button>
              <button className="cta outline" onClick={() => chooseReview('unclear')}>Try an unreadable plate</button>
            </div>
            {review === 'unclear' && <div className="review">
              <p role="status"><strong>Plate unreadable.</strong> Entry is pending until staff review it.</p>
              <div className="actions"><button className="cta" onClick={() => chooseReview('manual')}>Review manually</button></div>
            </div>}
            {['manual', 'clear'].includes(review) && <form className="review" key={review} onSubmit={confirm}>
              {review === 'clear' && <p><strong>Simulated OCR result</strong><br />{samplePlate}</p>}
              <label className="fieldlabel" htmlFor="observed">Plate observed at the gate</label>
              <input id="observed" name="observed" className="field" required maxLength="32" defaultValue={review === 'clear' ? samplePlate : ''} />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="cta" type="submit">Confirm check-in</button>
            </form>}
          </>}
      </section>
    </div>}
  </>;
}

function Visits({ booking, slot, onReset }) {
  return <>
    <Heading label="Owner workspace · Facility manager" title="Completed visits">
      Review the truck’s arrival and departure at {facility}.
    </Heading>
    <section className="card pad">
      {booking?.checkOut ? <><h2>Visit complete</h2><VisitDetails booking={booking} slot={slot} /></>
        : <><h2>No completed visit yet</h2><div className="actions"><Action to="#gate">Open facility gate</Action></div></>}
    </section>
    <section className="card pad section">
      <h2>How the pilot will measure impact</h2>
      <p>SDG Target 9.4 · Compare median engine-on idle minutes per completed visit across similar shifts. Track queue wait and occupied dock-hours separately.</p>
      <p className="small muted">This sample visit has simulated gate times. Engine-on waiting will be observed during the pilot.</p>
    </section>
    <div className="actions"><button type="button" className="cta outline" onClick={onReset}>Restart factory demo</button></div>
  </>;
}

function MapPreview() {
  const [area, setArea] = useState('Tongi, Gazipur');
  return <>
    <Heading label="Renter workspace · Sample locations" title="Map preview">
      Choose a sample area to preview the facility location.
    </Heading>
    <section className="card pad">
      <label className="fieldlabel" htmlFor="area">Sample area</label>
      <select className="field" id="area" value={area} onChange={(event) => setArea(event.target.value)}>
        <option>Tongi, Gazipur</option><option>Uttara, Dhaka</option>
      </select>
      <div className="schematic" role="img" aria-label={area + ' illustrative map showing the sample factory location'}>
        <span className="map-river" /><span className="map-road" />
        <span className={'map-label ' + (area.startsWith('Uttara') ? 'south' : '')}>{area}</span>
        <span className="map-pin">{facility}</span>
      </div>
      <p className="small muted">Illustrative geography and sample locations.</p>
    </section>
  </>;
}

function App() {
  const [page, setPage] = useState(currentPage);
  const [demo, setDemo] = useState(readDemo);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    function routeChanged() {
      setPage(currentPage());
      setNotice('');
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        document.querySelector('h1')?.focus({ preventScroll: true });
      });
    }
    window.addEventListener('hashchange', routeChanged);
    return () => window.removeEventListener('hashchange', routeChanged);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(demo));
    } catch {
      // The current tab retains its sample state.
    }
  }, [demo]);

  function reset() {
    setDemo(initialDemo());
    location.hash = '';
  }

  const booking = demo.booking;
  const slot = booking && windows.find((item) => item.id === booking.slotId);
  const updateBooking = (fields) => setDemo((current) => ({ ...current, booking: { ...current.booking, ...fields } }));

  let view;
  switch (page) {
    case 'owner':
      view = <Owner demo={demo} onPublish={(published) => {
        if (booking) published = [...published, booking.slotId];
        setDemo({ ...demo, published, ownerPublished: true });
        setNotice('Sample availability updated.');
      }} />;
      break;
    case 'renter':
      view = <Renter demo={demo} onLoad={() => setDemo({ ...demo, published: windows.map((item) => item.id) })}
        onBook={(selected, plate) => {
          setDemo({ ...demo, booking: { slotId: selected.id, plate, ref: 'SP-DOCK-102' } });
          location.hash = 'booking';
        }} />;
      break;
    case 'booking':
      view = <Booking booking={booking} slot={slot} onArrive={() => {
        updateBooking({ arrived: true });
        location.hash = 'gate';
      }} />;
      break;
    case 'gate':
      view = <Gate booking={booking} slot={slot} onCheckIn={(checkIn) => updateBooking({ checkIn })}
        onCheckOut={(checkOut) => updateBooking({ checkOut })} />;
      break;
    case 'visits':
      view = <Visits booking={booking} slot={slot} onReset={reset} />;
      break;
    case 'map':
      view = <MapPreview />;
      break;
    default:
      view = <Welcome />;
  }

  return <div className={'app ' + (page === 'welcome' ? 'welcome' : 'workspace')}>
    <header className="top"><Brand />{page !== 'welcome' && <a className="switch" href="#">Switch role</a>}</header>
    {page !== 'welcome' && <RoleNav page={page} />}
    <main id="screen">{view}<p className="notice" role="status">{notice}</p></main>
    <footer className="footer">
      <span>Round 1 · Simulated bookings and gate checks</span>
      {page !== 'welcome' && page !== 'visits' && <button type="button" onClick={reset}>Reset demo</button>}
    </footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
