import { addressOf, coordText, directionsUrl, locationText, mapsUrl } from '../lib/space.js';
import { Icon } from './Icon.jsx';
import { toast } from './overlay.jsx';

async function copyLocation(space) {
  try {
    await navigator.clipboard.writeText(locationText(space));
    toast('Address and map link copied', { icon: 'link' });
  } catch {
    toast('Couldn’t copy. Select the address instead.', { tone: 'stop', icon: 'alert' });
  }
}

/** Exact address, landmark, coordinates and map links for a space. */
export function Address({ space, compact = false }) {
  return (
    <div className={compact ? 'address compact' : 'address'}>
      <div className="address-text">
        <Icon name="pin" size={16} />
        <div>
          <p className="address-line" translate="no">{addressOf(space)}</p>
          {space.landmark && <p className="small muted">{space.landmark}</p>}
          <a className="address-coords tiny mono" href={mapsUrl(space)} target="_blank" rel="noreferrer">{coordText(space.ll)}</a>
        </div>
      </div>
      <div className="address-actions">
        <a className="btn sm" href={directionsUrl(space)} target="_blank" rel="noreferrer"><Icon name="route" size={15} />Directions</a>
        <a className="btn sm ghost" href={mapsUrl(space)} target="_blank" rel="noreferrer"><Icon name="arrowUpRight" size={15} />Google Maps</a>
        <button type="button" className="btn sm ghost" onClick={() => copyLocation(space)}><Icon name="link" size={15} />Copy</button>
      </div>
    </div>
  );
}
