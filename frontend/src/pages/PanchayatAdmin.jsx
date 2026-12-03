import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gavel, PlusCircle, ExternalLink, Award } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function PanchayatAdmin() {
  const { isStaff } = useAuth();
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    record_type: 'Gram Sabha Meeting', title: '', amount: 0, event_date: '2026-11-30', status: 'Published', details: ''
  });

  const load = async () => {
    const res = await api.get('/panchayat');
    setRows(res.data.data || []);
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/panchayat', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Gavel size={24} color="#0f2942" /> Panchayat & Village Administration</h1>
          <p className="page-subtitle">Gram Sabha meetings, resolutions, budget & funds, house/water taxes, work orders, public notices & audits</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/leadership" className="btn btn-accent btn-sm">
            <Award size={14} /> Sarpanch, Vice Sarpanch & Ward Members
          </Link>
          <a href="https://egramswaraj.gov.in/" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> eGramSwaraj Portal
          </a>
          {isStaff && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
              <PlusCircle size={14} /> Publish Panchayat Record
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ref No</th>
                <th>Record Type</th>
                <th>Title & Details</th>
                <th>Date</th>
                <th>Budget / Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.reference_no}</strong></td>
                  <td><span className="badge badge-info">{r.record_type}</span></td>
                  <td><strong>{r.title}</strong><br /><small style={{ color: 'var(--text-muted)' }}>{r.details}</small></td>
                  <td>{r.event_date || '—'}</td>
                  <td><strong>{r.amount ? `₹${Number(r.amount).toLocaleString()}` : '—'}</strong></td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Add Panchayat Administration Record" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select className="form-control" value={form.record_type} onChange={(e) => setForm({ ...form, record_type: e.target.value })}>
                {['Gram Sabha Meeting', 'Panchayat Resolution', 'Budget & Funds', 'Income & Expenditure', 'House & Water Tax', 'Building Permission', 'Public Notice', 'Government Circular', 'Work Order', 'Audit Report'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Event / Issue Date</label>
              <input type="date" className="form-control" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Amount / Budget (₹, 0 if N/A)</label>
            <input type="number" className="form-control" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Details / Resolution Summary</label>
            <textarea className="form-control" rows={3} required value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Publish Record</button>
        </form>
      </Modal>
    </div>
  );
}
