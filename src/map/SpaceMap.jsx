import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { cx } from '../lib/format.js';
import { Icon } from '../ui/Icon.jsx';
import { toast } from '../ui/overlay.jsx';

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const iconCache = new Map();
function pinIcon(label, state, hourly) {
  const key = `${label}|${state}|${hourly}`;
  if (!iconCache.has(key)) {
    iconCache.set(key, L.divIcon({
      className: 'pin-wrap',
      html: `<span class="pin ${state} ${hourly ? 'pin-hourly' : ''}"><span class="pin-label">${esc(label)}</span></span>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    }));
  }
  return iconCache.get(key);
}

const dotIcon = (cls, title) => L.divIcon({ className: 'pin-wrap', html: `<span class="${cls}" title="${esc(title)}"></span>`, iconSize: [0, 0], iconAnchor: [0, 0] });
const youIcon = dotIcon('map-you', 'Your location');
const pickIcon = dotIcon('map-pick', 'Selected location');

function Behaviour({ spaces, selectedId, fitKey, onBackground, onPick }) {
  const map = useMap();
  useMapEvents({
    click(e) {
      if (onPick) onPick([+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]);
      else onBackground?.();
    },
  });

  // Leaflet measures its container once; re-measure when it is shown or resized.
  const pendingFit = useRef(false);
  const hasSize = () => { const c = map.getContainer(); return c.clientWidth > 0 && c.clientHeight > 0; };
  const fit = () => {
    if (!spaces.length) return;
    // A hidden map has no size, and Leaflet would compute NaN; frame it once it is shown.
    if (!hasSize()) { pendingFit.current = true; return; }
    pendingFit.current = false;
    if (spaces.length === 1) map.flyTo(spaces[0].ll, Math.max(map.getZoom(), 15), { duration: 0.6 });
    else map.flyToBounds(L.latLngBounds(spaces.map((s) => s.ll)), { padding: [60, 60], maxZoom: 15, duration: 0.6 });
  };
  const fitRef = useRef(fit);
  fitRef.current = fit;

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (!hasSize()) return;
      map.invalidateSize();
      if (pendingFit.current) fitRef.current();
    });
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]); // eslint-disable-line react-hooks/exhaustive-deps

  // Frame the current results whenever the filter or view visibility changes.
  useEffect(() => {
    if (fitKey == null) return;
    const t = setTimeout(() => {
      if (hasSize()) map.invalidateSize();
      fitRef.current();
    }, 60);
    return () => clearTimeout(t);
  }, [fitKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bring a selected pin into view if it is off screen.
  useEffect(() => {
    const sp = spaces.find((s) => s.id === selectedId);
    if (sp && hasSize() && !map.getBounds().pad(-0.15).contains(sp.ll)) map.panTo(sp.ll, { duration: 0.5 });
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function LocateButton({ onLocate }) {
  const map = useMap();
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  // Keep clicks on the button from reaching the map underneath.
  useEffect(() => { if (ref.current) { L.DomEvent.disableClickPropagation(ref.current); L.DomEvent.disableScrollPropagation(ref.current); } }, []);
  const locate = () => {
    if (!navigator.geolocation) return toast('Location is not available in this browser', { tone: 'stop', icon: 'alert' });
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setBusy(false); const ll = [pos.coords.latitude, pos.coords.longitude]; onLocate(ll); map.flyTo(ll, 15, { duration: 0.8 }); },
      () => { setBusy(false); toast('Couldn’t get your location. Check the browser permission.', { tone: 'stop', icon: 'alert' }); },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };
  return (
    <button ref={ref} type="button" className={cx('btn icon sm map-locate', busy && 'busy')} onClick={locate} aria-label="Show my location">
      <Icon name="target" size={17} />
    </button>
  );
}

export function SpaceMap({
  spaces = [], selectedId, hoveredId, onSelect, onHover, pinLabel, center, zoom = 13, fitKey, mini = false,
  onPick, picked, home, className, children,
}) {
  const [me, setMe] = useState(null);
  const initial = useRef(center ?? spaces[0]?.ll ?? [23.8759, 90.3995]).current;
  const markers = useMemo(() => spaces.map((sp) => {
    const state = sp.id === selectedId ? 'active' : sp.id === hoveredId ? 'hover' : '';
    return { sp, icon: pinIcon(pinLabel ? pinLabel(sp) : sp.name, state, sp.per === 'hour'), z: state === 'active' ? 1000 : state === 'hover' ? 500 : 0 };
  }), [spaces, selectedId, hoveredId, pinLabel]);

  return (
    <div className={cx('spacemap', mini && 'spacemap-mini', onPick && 'picking', className)}>
      <MapContainer center={initial} zoom={zoom} scrollWheelZoom={!mini} dragging={!mini || !!onPick} zoomControl={!mini}
        doubleClickZoom={!mini} attributionControl className="spacemap-leaflet">
        <TileLayer url={TILES} attribution={ATTRIBUTION} maxZoom={19} />
        <Behaviour spaces={spaces} selectedId={selectedId} fitKey={fitKey} onBackground={() => onSelect?.(null)} onPick={onPick} />
        {markers.map(({ sp, icon, z }) => (
          <Marker key={sp.id} position={sp.ll} icon={icon} zIndexOffset={z} keyboard={!mini}
            eventHandlers={mini ? {} : { click: () => onSelect?.(sp.id), mouseover: () => onHover?.(sp.id), mouseout: () => onHover?.(null) }} />
        ))}
        {home && <Marker position={home} icon={youIcon} interactive={false} />}
        {me && <Marker position={me} icon={youIcon} interactive={false} />}
        {picked && <Marker position={picked} icon={pickIcon} interactive={false} />}
        {!mini && <LocateButton onLocate={setMe} />}
      </MapContainer>
      {children}
    </div>
  );
}
