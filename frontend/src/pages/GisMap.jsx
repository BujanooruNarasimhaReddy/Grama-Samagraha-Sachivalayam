import React, { useEffect, useState } from 'react';
import { Map, PlusCircle } from 'lucide-react';
import api from '../services/api';
import VillageGisMap from '../components/VillageGisMap';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

const LAYERS = [
  'All', 'Government Building', 'Hospital / PHC', 'School', 'Water Tank', 'Borewell',
  'Tree Plantation', 'Anganwadi Centre', 'Pond / Lake', 'Road', 'Public Toilet',
  'Agricultural Land', 'Street Light', 'Drainage System', 'Public Facility', 'Household Cluster'
];

export default function GisMap() {
  const { isStaff } = useAuth();
  const [locations, setLocations] = useState([]);
  const [layer, setLayer] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '', layer_type: 'Water Tank', latitude: 15.1095, longitude: 78.404, status: 'Operational', responsible_dept: 'RWS&S', description: ''
  });

  const load = async () => {
    const res = await api.get('/gis', { params: layer !== 'All' ? { layer_type: layer } : {} });
    setLocations(res.data.data || []);
  };
  useEffect(() => { load(); }, [layer]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/gis', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Map size={24} color="#0284c7" /> Village GIS Map & Geo-Location Management</h1>
          <p className="page-subtitle">Interactive village boundaries, roads, water tanks, borewells, trees, schools, PHCs, Anganwadis & public facilities</p>
        </div>
        {isStaff && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <PlusCircle size={15} /> Register GIS Location
          </button>
        )}
      </div>

      <div className="tabs">
        {LAYERS.slice(0, 11).map((l) => (
          <button key={l} type="button" className={`tab-btn ${layer === l ? 'active' : ''}`} onClick={() => setLayer(l)}>
            {l}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <VillageGisMap locations={locations} height={460} />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Geo-Tagged Assets Directory ({locations.length})</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset / Landmark</th>
                <th>GIS Layer</th>
                <th>GPS Coordinates</th>
                <th>Department</th>
                <th>Status</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {locations.map((loc) => (
                <tr key={loc.id}>
                  <td><strong>{loc.name}</strong></td>
                  <td><span className="badge badge-info">{loc.layer_type}</span></td>
                  <td><code>{Number(loc.latitude).toFixed(4)}, {Number(loc.longitude).toFixed(4)}</code></td>
                  <td>{loc.responsible_dept}</td>
                  <td><StatusBadge status={loc.status} /></td>
                  <td style={{ fontSize: '0.8rem' }}>{loc.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Register New Geo-Tagged Village Asset" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Asset / Facility Name</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">GIS Layer Type</label>
              <select className="form-control" value={form.layer_type} onChange={(e) => setForm({ ...form, layer_type: e.target.value })}>
                {LAYERS.slice(1).map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input type="number" step="0.0001" className="form-control" required value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input type="number" step="0.0001" className="form-control" required value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Save to GIS Map</button>
        </form>
      </Modal>
    </div>
  );
}
