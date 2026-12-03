import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { A } from './images.js';
import { actions, demoFacilities, icon, logo, startSpotto } from './spotto.js';
import { bindActions, Template } from './template.jsx';
import './styles.css';

const statusIcons = icon('signal') + icon('wifi') + icon('battery');

function RolePicker({ workspace }) {
  return <>
    <header className="top">
      <div className="row">
        {workspace && <button type="button" aria-label="Go back" onClick={actions.back}><Template markup={icon('back')} /></button>}
        <span className="brand"><Template markup={logo} /></span>
      </div>
    </header>
    <div className="hero">
      <img src={A.hero} alt="" />
      <h1>Space that<br />moves your<br /><span className="mark">business</span></h1>
      <p>Find parking, storage and logistics spaces in one place.</p>
    </div>
    <div className="card role-options" aria-label="Choose a workspace">
      <button type="button" className="menu" onClick={() => actions.enterDemoRole('owner')}>
        <span className="tileicon"><Template markup={icon('warehouse')} /></span>
        <span className="grow"><strong>Continue as owner</strong><span className="muted">List spaces and manage availability</span></span>
        <Template markup={icon('right')} />
      </button>
      <button type="button" className="menu" onClick={() => actions.enterDemoRole('user')}>
        <span className="tileicon"><Template markup={icon('user')} /></span>
        <span className="grow"><strong>Continue as renter</strong><span className="muted">Find, book and save spaces</span></span>
        <Template markup={icon('right')} />
      </button>
    </div>
    {workspace && <section className="section">
      <div className="section-title"><h2>Gate display demo</h2></div>
      <div className="card">{demoFacilities.map((facility, index) => <button type="button" className="menu" key={facility} onClick={() => actions.openGateDisplay(index)}>
        <Template markup={icon('shield')} /><strong className="grow">{facility}</strong><Template markup={icon('right')} />
      </button>)}</div>
    </section>}
  </>;
}

function Navigation({ view }) {
  function select(id) {
    if (view.owner) actions.setOwnerTab(id);
    else if (id === 'find') actions.openFind();
    else actions.go(id);
  }

  return <nav id="nav" aria-label={view.owner ? 'Owner workspace' : 'Renter workspace'}
    className={['nav', view.owner ? 'owner-nav' : 'renter-nav', view.hideNav && 'hide'].filter(Boolean).join(' ')}>
    {view.tabs.map(({ id, label, icon: graphic }) => <button type="button" key={id}
      className={view.current === id ? 'active' : undefined}
      aria-current={view.current === id ? 'page' : undefined} onClick={() => select(id)}>
      <span className={id === 'find' ? 'navico nav-search' : 'navico'}><Template markup={graphic} /></span>
      <span>{label}</span>
    </button>)}
  </nav>;
}

function Sheet({ modal }) {
  return <div className="sheetback" onClick={(event) => actions.closeBackdrop(event, event.currentTarget)}>
    <section className="sheet" role="dialog" aria-modal="true" aria-label={modal.title}>
      <div className="handle" />
      <div className="section-title">
        <h2>{modal.title}</h2>
        <button className="circle" aria-label="Close" onClick={actions.closeSheet}><Template markup={icon('close')} /></button>
      </div>
      <Template markup={modal.body} />
    </section>
  </div>;
}

function App({ view }) {
  return <>
    <div className={view.hideNav ? 'app' : 'app has-navigation'}>
      <div className="status"><span>9:41</span><span id="statusIcons"><Template markup={statusIcons} /></span></div>
      <main id="screen" className={['screen', 'screen-' + view.page, view.ownerScreen && 'owner-screen', view.gate && 'guard-screen'].filter(Boolean).join(' ')}>
        {view.picker ? <RolePicker workspace={view.workspace} /> : <Template key={view.revision} markup={view.markup} />}
      </main>
      <Navigation view={view} />
    </div>
    <div id="modal">{view.modal && <Sheet key={view.modalRevision} modal={view.modal} />}</div>
    <div id="toast" role="status">{view.toast && <div className="toast">{view.toast}</div>}</div>
  </>;
}

const container = document.getElementById('root');
const root = createRoot(container);
let view = { modalRevision: 0 };

bindActions(container, actions);
startSpotto((changes) => {
  view = { ...view, ...changes };
  if (changes.modal) view.modalRevision += 1;
  flushSync(() => root.render(<App view={view} />));
});
