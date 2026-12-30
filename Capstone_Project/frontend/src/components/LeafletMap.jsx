import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function LeafletMap({ lat, lng, title, locality }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || lat == null || lng == null) return undefined;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current).setView([lat, lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 11,
      fillColor: '#A81F3D',
      color: '#F2B21B',
      weight: 3,
      opacity: 1,
      fillOpacity: 0.95,
    }).addTo(map);
    marker.bindPopup(`<strong>${title}</strong><br/>${locality || ''}`).openPopup();

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, title, locality]);

  if (lat == null || lng == null) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="leaflet-box"
      aria-label={`Map location for ${title}`}
    />
  );
}
