import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useI18n } from '@/lib/i18n/I18nContext';

// Pins are drawn as plain elements rather than Leaflet's image icons, which
// break under a bundler: the numbered pin matches its row in the list, and the
// solid dot is the point everything was measured from.
const numberedPin = (n) =>
  L.divIcon({
    className: '',
    html: `<span class="flex items-center justify-center w-6 h-6 rounded-full bg-card border-2 border-primary text-[11px] font-semibold leading-none">${n}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const areaPin = L.divIcon({
  className: '',
  html: '<span class="block w-4 h-4 rounded-full bg-secondary border-2 border-card shadow"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

// Frames the map so the search point and every restaurant are visible together,
// which is the whole point of showing it: how far apart the options sit.
function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 14);
      return;
    }
    map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [28, 28], maxZoom: 15 });
  }, [points, map]);
  return null;
}

export default function RestaurantMap({ center, options }) {
  const { t } = useI18n();

  // Keeps each pin's number matching its position in the list above.
  const places = useMemo(
    () =>
      (options || [])
        .map((o, index) => ({ name: o.name, lat: Number(o.lat), lng: Number(o.lng), index }))
        .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)),
    [options],
  );

  const area =
    center && Number.isFinite(Number(center.lat)) && Number.isFinite(Number(center.lng))
      ? { lat: Number(center.lat), lng: Number(center.lng) }
      : null;

  const start = area || places[0];
  if (!start) return null;

  const framed = area ? [area, ...places] : places;

  return (
    <div className="relative z-0 rounded-xl overflow-hidden border border-border h-[320px]">
      <MapContainer
        center={[start.lat, start.lng]}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={framed} />
        {area && (
          <Marker position={[area.lat, area.lng]} icon={areaPin}>
            <Popup>{t('meal.mapArea')}</Popup>
          </Marker>
        )}
        {places.map((p) => (
          <Marker key={`${p.name}-${p.index}`} position={[p.lat, p.lng]} icon={numberedPin(p.index + 1)}>
            <Popup>{p.name}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}