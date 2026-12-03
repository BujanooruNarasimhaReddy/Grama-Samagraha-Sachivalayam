import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, MapPin, Compass } from 'lucide-react';

const LAYER_COLORS = {
  'Government Building': '#0f2942',
  'Hospital / PHC': '#dc2626',
  'School': '#2563eb',
  'Water Tank': '#0284c7',
  'Borewell': '#0ea5e9',
  'Tree Plantation': '#15803d',
  'Anganwadi Centre': '#db2777',
  'Pond / Lake': '#0891b2',
  'Road': '#475569',
  'Public Toilet': '#0284c7',
  'Agricultural Land': '#65a30d',
  'Street Light': '#d97706',
  'Drainage System': '#64748b',
  'Public Facility': '#0284c7',
  'Village Boundary': '#0284c7',
  'Household Cluster': '#9333ea'
};

export default function VillageGisMap({ locations = [], height = 420, onSelectPoint }) {
  const [viewMode, setViewMode] = useState('vector'); // 'vector' (works 100% offline too) | 'leaflet'
  const [selectedLoc, setSelectedLoc] = useState(null);
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);

  useEffect(() => {
    if (viewMode !== 'leaflet' || !mapContainerRef.current) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const center = locations.length
      ? [Number(locations[0].latitude) || 15.1078, Number(locations[0].longitude) || 78.4045]
      : [15.1078, 78.4045];

    const map = L.map(mapContainerRef.current).setView(center, 14);
    leafletMapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | Village GIS'
    }).addTo(map);

    // Village boundary polygon
    L.polygon(
      [
        [15.138, 78.360],
        [15.142, 78.445],
        [15.075, 78.442],
        [15.072, 78.362]
      ],
      { color: '#0284c7', fillColor: '#38bdf8', fillOpacity: 0.08, dashArray: '6 4' }
    ).addTo(map).bindPopup('<strong>Uyyalawada Gram Panchayat Boundary</strong>');

    locations.forEach((loc) => {
      const lat = Number(loc.latitude);
      const lng = Number(loc.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;
      const color = LAYER_COLORS[loc.layer_type] || '#0284c7';

      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92
      }).addTo(map);

      marker.bindPopup(
        `<div style="font-family:sans-serif;font-size:12px;">
          <strong>${loc.name}</strong><br/>
          <span style="color:${color};font-weight:700;">${loc.layer_type}</span><br/>
          Status: ${loc.status || 'Operational'}<br/>
          Dept: ${loc.responsible_dept || 'Panchayat'}<br/>
          <small>${loc.description || ''}</small>
        </div>`
      );
      marker.on('click', () => {
        setSelectedLoc(loc);
        if (onSelectPoint) onSelectPoint(loc);
      });
    });

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [viewMode, locations]);

  // Normalize lat/lng to SVG canvas coordinates (0..800, 0..420)
  const lats = locations.map((l) => Number(l.latitude)).filter((n) => !Number.isNaN(n));
  const lngs = locations.map((l) => Number(l.longitude)).filter((n) => !Number.isNaN(n));
  const minLat = lats.length ? Math.min(...lats) - 0.004 : 16.29;
  const maxLat = lats.length ? Math.max(...lats) + 0.004 : 16.33;
  const minLng = lngs.length ? Math.min(...lngs) - 0.004 : 80.41;
  const maxLng = lngs.length ? Math.max(...lngs) + 0.004 : 80.46;

  const project = (lat, lng) => {
    const x = 60 + ((Number(lng) - minLng) / Math.max(maxLng - minLng, 0.001)) * 680;
    const y = 370 - ((Number(lat) - minLat) / Math.max(maxLat - minLat, 0.001)) * 320;
    return { x, y };
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <Compass size={15} /> Showing <strong>{locations.length}</strong> geo-tagged village assets & landmarks
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'vector' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('vector')}
          >
            <Layers size={14} /> Interactive Village Schematic
          </button>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'leaflet' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('leaflet')}
          >
            <MapPin size={14} /> Live Satellite / OSM Map
          </button>
        </div>
      </div>

      {viewMode === 'leaflet' ? (
        <div
          ref={mapContainerRef}
          style={{ width: '100%', height, borderRadius: 10, border: '1px solid var(--border)', zIndex: 1 }}
        />
      ) : (
        <div style={{ position: 'relative', borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden', background: '#eef6f1' }}>
          <svg viewBox="0 0 800 420" style={{ width: '100%', height, display: 'block' }}>
            {/* Grid & Agricultural Fields Background */}
            <defs>
              <pattern id="gisGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d4e5dc" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="800" height="420" fill="url(#gisGrid)" />
            {/* Village Boundary */}
            <polygon
              points="70,65 720,55 750,340 430,385 60,330"
              fill="#dcfce7"
              fillOpacity="0.35"
              stroke="#0284c7"
              strokeWidth="2.2"
              strokeDasharray="8 5"
            />
            <text x="84" y="84" fill="#0284c7" fontSize="12" fontWeight="700">
              UYYALAWADA MANDAL, NANDYAL DIST. GRAM PANCHAYAT GIS BOUNDARY
            </text>
            {/* Main Village Roads */}
            <path d="M 60 220 Q 340 190 740 215" fill="none" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
            <path d="M 60 220 Q 340 190 740 215" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="8 6" />
            <path d="M 380 55 L 405 375" fill="none" stroke="#94a3b8" strokeWidth="6" />
            {/* Canal / Water Stream */}
            <path d="M 110 340 Q 260 280 490 310 T 730 280" fill="none" stroke="#38bdf8" strokeWidth="6" strokeOpacity="0.55" />

            {/* Geo-tagged Markers */}
            {locations.map((loc) => {
              const { x, y } = project(loc.latitude, loc.longitude);
              const color = LAYER_COLORS[loc.layer_type] || '#0284c7';
              const isSelected = selectedLoc?.id === loc.id;
              return (
                <g
                  key={loc.id || loc.name}
                  transform={`translate(${x}, ${y})`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setSelectedLoc(loc);
                    if (onSelectPoint) onSelectPoint(loc);
                  }}
                >
                  {isSelected && <circle r="16" fill={color} fillOpacity="0.22" />}
                  <circle r="9" fill={color} stroke="#ffffff" strokeWidth="2.5" />
                  <text
                    x="13"
                    y="4"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#0f2942"
                    style={{ paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: 3 }}
                  >
                    {loc.name.length > 26 ? `${loc.name.slice(0, 25)}…` : loc.name}
                  </text>
                </g>
              );
            })}
          </svg>

          {selectedLoc && (
            <div
              style={{
                position: 'absolute',
                right: 12,
                bottom: 12,
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '10px 14px',
                maxWidth: 300,
                boxShadow: 'var(--shadow-lg)',
                fontSize: '0.8rem'
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{selectedLoc.name}</div>
              <div style={{ color: LAYER_COLORS[selectedLoc.layer_type] || 'var(--primary)', fontWeight: 700, fontSize: '0.75rem' }}>
                {selectedLoc.layer_type} • {selectedLoc.status}
              </div>
              <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>{selectedLoc.description}</div>
              <div style={{ marginTop: 5, fontSize: '0.73rem', color: '#475569' }}>
                GPS: {Number(selectedLoc.latitude).toFixed(4)}, {Number(selectedLoc.longitude).toFixed(4)} | Dept: {selectedLoc.responsible_dept}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
        {Object.entries(LAYER_COLORS).slice(0, 12).map(([label, col]) => (
          <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: col, display: 'inline-block' }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
