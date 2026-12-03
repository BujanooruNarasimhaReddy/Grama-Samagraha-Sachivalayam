import React, { useEffect, useState } from 'react';
import { Building2, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

const CATEGORIES = ['All', 'Roads & Transportation', 'Drinking Water', 'Electricity', 'Public Buildings'];

export default function Infrastructure() {
  const { isStaff } = useAuth();
  const [assets, setAssets] = useState([]);
  const [category, setCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    category: 'Roads & Transportation',
    sub_type: 'CC Cement Road',
    name: '',
    location_text: '',
    condition_status: 'Good',
    availability: 'Operational',
    responsible_dept: 'Panchayat Raj Engineering',
    development_status: 'In Progress',
    maintenance_history: ''
  });

  const load = async () => {
    const res = await api.get('/infrastructure', { params: category !== 'All' ? { category } : {} });
    setAssets(res.data.data || []);
  };

  useEffect(() => { load(); }, [category]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await api.post('/infrastructure', form);
    setMsg(`Infrastructure asset registered: ${res.data.asset_code}`);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Building2 size={24} color="#0284c7" /> Village Infrastructure & Development</h1>
          <p className="page-subtitle">Roads, drainage, drinking water tanks, RO plants, electricity, solar projects & public buildings</p>
        </div>
        {isStaff && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <PlusCircle size={15} /> Add Infrastructure Asset
          </button>
        )}
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="tabs">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className={`tab-btn ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset Code</th>
                <th>Category & Sub-Type</th>
                <th>Asset Name & Location</th>
                <th>Condition</th>
                <th>Availability</th>
                <th>Responsible Dept</th>
                <th>Dev Status</th>
                <th>Maintenance History</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.asset_code}</strong></td>
                  <td><span className="badge badge-info">{a.category}</span><br /><small>{a.sub_type}</small></td>
                  <td><strong>{a.name}</strong><br /><small style={{ color: 'var(--text-muted)' }}>{a.location_text}</small></td>
                  <td><StatusBadge status={a.condition_status} /></td>
                  <td style={{ fontSize: '0.8rem' }}>{a.availability}</td>
                  <td>{a.responsible_dept}</td>
                  <td><StatusBadge status={a.development_status} /></td>
                  <td style={{ maxWidth: 230, fontSize: '0.78rem' }}>{a.maintenance_history}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Register Village Infrastructure Asset" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Sub-Type</label>
              <input className="form-control" required value={form.sub_type} onChange={(e) => setForm({ ...form, sub_type: e.target.value })} placeholder="e.g. Borewell, Solar Street Light, School" />
            </div>
            <div className="form-group">
              <label className="form-label">Asset Name</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-control" required value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Condition</label>
              <select className="form-control" value={form.condition_status} onChange={(e) => setForm({ ...form, condition_status: e.target.value })}>
                {['Good', 'Fair', 'Needs Repair', 'Under Construction', 'Critical'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Responsible Department</label>
              <input className="form-control" value={form.responsible_dept} onChange={(e) => setForm({ ...form, responsible_dept: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Maintenance History</label>
            <textarea className="form-control" rows={2} value={form.maintenance_history} onChange={(e) => setForm({ ...form, maintenance_history: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Save Asset</button>
        </form>
      </Modal>
    </div>
  );
}
