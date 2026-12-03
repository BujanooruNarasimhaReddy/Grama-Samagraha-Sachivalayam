import React, { useEffect, useState } from 'react';
import { Trees, Droplets, Sprout, AlertTriangle, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import VillageGisMap from '../components/VillageGisMap';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';

export default function GreenVillage() {
  const [data, setData] = useState({ summary: {}, trees: [], initiatives: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    programme_name: '', plantation_type: 'Roadside Plantation', species: 'Neem & Pongamia',
    location_text: '', latitude: 15.1110, longitude: 78.406, planted_count: 250,
    surviving_count: 240, damaged_count: 10, watering_schedule: 'Alternate Days', caretaker: 'Village Volunteers'
  });

  const load = async () => {
    const res = await api.get('/environment');
    setData({ summary: res.data.summary || {}, trees: res.data.trees || [], initiatives: res.data.initiatives || [] });
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/environment/trees', form);
    setMsg('Tree plantation drive registered and mapped on Village GIS!');
    setModalOpen(false);
    load();
  };

  const mapPoints = data.trees.map((t) => ({
    id: `tree-${t.id}`,
    name: `${t.programme_name} (${t.surviving_count}/${t.planted_count})`,
    layer_type: 'Tree Plantation',
    latitude: t.latitude,
    longitude: t.longitude,
    status: t.status,
    description: `Species: ${t.species} | Watering: ${t.watering_schedule}`,
    responsible_dept: t.caretaker
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Trees size={24} color="#15803d" /> Trees, Environment & Green Village</h1>
          <p className="page-subtitle">Tree plantation & survival tracking, watering schedules, rainwater harvesting, pond restoration & plastic-free village</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
          <PlusCircle size={15} /> Register Tree Plantation
        </button>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="kpi-grid">
        <StatCard label="Total Trees Planted" value={(data.summary.total_planted || 0).toLocaleString()} icon={Trees} color="#15803d" bg="#dcfce7" />
        <StatCard label="Surviving Trees" value={(data.summary.total_surviving || 0).toLocaleString()} sub={`${data.summary.survival_rate || 0}% Survival Rate`} icon={Sprout} color="#0284c7" bg="#e0f2fe" />
        <StatCard label="Damaged / Replacements" value={(data.summary.total_damaged || 0).toLocaleString()} sub="Scheduled for gap filling" icon={AlertTriangle} color="#d97706" bg="#fef3c7" />
        <StatCard label="Eco Conservation Drives" value={data.initiatives.length} sub="Ponds, Rainwater & Plastic-Free" icon={Droplets} color="#0284c7" bg="#e0f2fe" />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title">Interactive Green Village Plantation Location Map</div>
        </div>
        <VillageGisMap locations={mapPoints} height={330} />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title">Tree Plantation Programmes & Watering Schedules</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Programme</th>
                <th>Type & Species</th>
                <th>Location</th>
                <th>Planted / Surviving / Damaged</th>
                <th>Watering Schedule</th>
                <th>Caretaker</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.trees.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.programme_name}</strong></td>
                  <td><span className="badge badge-success">{t.plantation_type}</span><br /><small>{t.species}</small></td>
                  <td>{t.location_text}</td>
                  <td><strong>{t.planted_count}</strong> / <span style={{ color: '#15803d', fontWeight: 700 }}>{t.surviving_count}</span> / <span style={{ color: '#dc2626' }}>{t.damaged_count}</span></td>
                  <td>{t.watering_schedule}</td>
                  <td>{t.caretaker}</td>
                  <td><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        {data.initiatives.map((ei) => (
          <div className="card" key={ei.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span className="badge badge-info">{ei.category}</span>
              <StatusBadge status={ei.status} />
            </div>
            <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{ei.title}</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '6px 0 10px' }}>{ei.details}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, marginBottom: 4 }}>
              <span>Location: {ei.location_text}</span>
              <span>{ei.progress_pct}% Complete</span>
            </div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${ei.progress_pct}%` }} /></div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} title="Register Tree Plantation Drive" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Programme Name</label>
              <input className="form-control" required value={form.programme_name} onChange={(e) => setForm({ ...form, programme_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Plantation Type</label>
              <select className="form-control" value={form.plantation_type} onChange={(e) => setForm({ ...form, plantation_type: e.target.value })}>
                {['Roadside Plantation', 'School Plantation', 'Forest Development', 'Community Garden', 'Park Development', 'Tree Distribution'].map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Species</label>
              <input className="form-control" required value={form.species} onChange={(e) => setForm({ ...form, species: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-control" required value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Trees Planted</label>
              <input type="number" className="form-control" value={form.planted_count} onChange={(e) => setForm({ ...form, planted_count: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Surviving Trees</label>
              <input type="number" className="form-control" value={form.surviving_count} onChange={(e) => setForm({ ...form, surviving_count: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save & Map Plantation</button>
        </form>
      </Modal>
    </div>
  );
}
