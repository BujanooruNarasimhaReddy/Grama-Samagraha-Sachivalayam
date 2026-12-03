import React, { useEffect, useState } from 'react';
import { Bell, Send } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function Notifications() {
  const { isStaff } = useAuth();
  const [items, setItems] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    title: '', message: '', category: 'Scheme Announcement', channel: 'All Channels', target_audience: 'All Citizens'
  });

  const load = async () => {
    const res = await api.get('/notifications');
    setItems(res.data.data || []);
  };
  useEffect(() => { load(); }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    const res = await api.post('/notifications', form);
    setMsg(`Alert broadcasted via ${res.data.data.channel}!`);
    setModalOpen(false);
    setForm({ title: '', message: '', category: 'Scheme Announcement', channel: 'All Channels', target_audience: 'All Citizens' });
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Bell size={24} color="#d97706" /> Notifications & Multi-Channel Alerts</h1>
          <p className="page-subtitle">SMS, Email & WhatsApp citizen broadcasts for schemes, pensions, weather alerts, health camps, water & meetings</p>
        </div>
        {isStaff && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <Send size={14} /> Broadcast New Alert
          </button>
        )}
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((n) => (
          <div className="card" key={n.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge badge-info">{n.category}</span>
                <span className="badge badge-warning">{n.channel}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Target: {n.target_audience}</span>
              </div>
              <StatusBadge status={n.delivery_status} />
            </div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--navy)' }}>{n.title}</div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>{n.message}</p>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 6 }}>
              Sent by: {n.sent_by} • {n.created_at}
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} title="Broadcast Multi-Channel Village Alert (SMS / Email / WhatsApp)" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSend}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Alert Category</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['Scheme Announcement', 'Application Update', 'Pension Update', 'Farmer Payment', 'Crop Insurance', 'Weather Alert', 'Health Camp', 'Vaccination', 'Water Supply', 'Cleaning Schedule', 'Village Meeting', 'Emergency Alert'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Delivery Channel</label>
              <select className="form-control" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                {['All Channels', 'SMS', 'WhatsApp', 'Email', 'In-App'].map((ch) => <option key={ch} value={ch}>{ch}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Target Audience</label>
            <input className="form-control" value={form.target_audience} onChange={(e) => setForm({ ...form, target_audience: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Announcement Title</label>
            <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Message Content</label>
            <textarea className="form-control" rows={3} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary"><Send size={14} /> Send Broadcast</button>
        </form>
      </Modal>
    </div>
  );
}
