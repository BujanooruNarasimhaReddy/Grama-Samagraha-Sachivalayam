import React, { useEffect, useState } from 'react';
import { Baby, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function WomenChild() {
  const { isStaff } = useAuth();
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    record_type: 'Anganwadi Centre', center_or_group: '', beneficiary_name: '', details: '', next_due_date: '2026-12-01', status: 'Active'
  });

  const load = async () => {
    const res = await api.get('/women-child');
    setRows(res.data.data || []);
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/women-child', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Baby size={24} color="#be185d" /> Women & Child Development</h1>
          <p className="page-subtitle">Anganwadi centres, pregnant women care, child immunization, Poshan nutrition, Women SHGs & Stree Nidhi loans</p>
        </div>
        {isStaff && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <PlusCircle size={14} /> Add WCD / SHG Record
          </button>
        )}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Anganwadi / SHG Group</th>
                <th>Beneficiary / Leader</th>
                <th>Details & Nutrition / Loan Notes</th>
                <th>Next Due / Review</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><span className="badge badge-info">{r.record_type}</span></td>
                  <td><strong>{r.center_or_group}</strong></td>
                  <td>{r.beneficiary_name}</td>
                  <td style={{ maxWidth: 320, fontSize: '0.8rem' }}>{r.details}</td>
                  <td>{r.next_due_date || '—'}</td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Add Women & Child Development Record" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select className="form-control" value={form.record_type} onChange={(e) => setForm({ ...form, record_type: e.target.value })}>
                {['Anganwadi Centre', 'Pregnant Woman Care', 'Child Health & Immunization', 'Nutrition & THR', 'Poshan Programme', 'Women SHG', 'SHG Loan', 'Girl Child Education', 'Child Protection'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Centre / SHG Name</label>
              <input className="form-control" required value={form.center_or_group} onChange={(e) => setForm({ ...form, center_or_group: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Beneficiary / Group Leader</label>
              <input className="form-control" value={form.beneficiary_name} onChange={(e) => setForm({ ...form, beneficiary_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Next Schedule Date</label>
              <input type="date" className="form-control" value={form.next_due_date} onChange={(e) => setForm({ ...form, next_due_date: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Details</label>
            <textarea className="form-control" rows={2} required value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Save Record</button>
        </form>
      </Modal>
    </div>
  );
}
