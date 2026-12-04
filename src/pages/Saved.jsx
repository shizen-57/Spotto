import { navigate } from '../lib/router.js';
import { useApp } from '../lib/store.js';
import { Empty } from '../ui/bits.jsx';
import { Icon } from '../ui/Icon.jsx';
import { SpaceCard } from '../ui/SpaceCard.jsx';
import './explore.css';

export default function Saved() {
  const st = useApp();
  const spaces = st.saved.map((id) => st.spaces.find((s) => s.id === id)).filter(Boolean);
  return (
    <div className="page">
      <header className="page-head">
        <div><span className="label">Shortlist</span><h1 className="h1">Saved spaces</h1></div>
        {spaces.length > 0 && <button className="btn ghost" onClick={() => navigate('/explore')}><Icon name="map" />Back to the map</button>}
      </header>
      {spaces.length === 0 ? (
        <Empty icon="heart" title="Nothing saved yet" body="Tap the heart on any space to keep it here while you compare options."
          action={<button className="btn signal" onClick={() => navigate('/explore')}>Explore spaces</button>} />
      ) : (
        <div className="saved-grid">
          {spaces.map((s, i) => <SpaceCard key={s.id} space={s} layout="tile" index={i} />)}
        </div>
      )}
    </div>
  );
}
