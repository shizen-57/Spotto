import { navigate } from '../lib/router.js';
import { Icon } from '../ui/Icon.jsx';

export default function NotFound() {
  return (
    <div className="notfound">
      <div>
        <p className="display" aria-hidden="true">404</p>
        <h1 className="h2">This bay is empty</h1>
        <p className="muted" style={{ margin: '10px 0 22px' }}>The page you’re after was moved, cancelled or never booked.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn signal" onClick={() => navigate('/explore')}><Icon name="map" />Explore spaces</button>
          <button className="btn ghost" onClick={() => navigate('/')}>Start screen</button>
        </div>
      </div>
    </div>
  );
}
