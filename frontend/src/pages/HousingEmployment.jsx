import React, { useEffect, useState } from 'react';
import { Home, PlusCircle, ExternalLink } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function HousingEmployment() {
  const { isStaff } = useAuth();
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    record_type: 'PMAY Housing', beneficiary_name: '', project_or_work: '', progress_pct: 25, days_worked: 0, daily_wage: 300, payment_status: 'Processing', status: 'Active'
  });

  const load = async () => {
    const res = await api.get('/housing-employment');
    setRows(res.data.data || []);
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/housing-employment', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Home size={24} color="#0284c7" /> Housing (PMAY) & Rural Employment (MGNREGA)</h1>
          <p className="page-subtitle">Government housing construction progress, MGNREGA job cards, work allocation, daily wages & labour welfare</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="https://pmayg.dord.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={14} /> PMAY-G</a>
          <a href="https://nrega.dord.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={14} /> MGNREGA</a>
          {isStaff && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
              <PlusCircle size={14} /> Add Record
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
                <th>Category</th>
                <th>Beneficiary / Group</th>
                <th>Project / Allocated Work</th>
                <th>Progress</th>
                <th>Days Worked / Wage</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.reference_no}</strong></td>
                  <td><span className="badge badge-info">{r.record_type}</span></td>
                  <td><strong>{r.beneficiary_name}</strong></td>
                  <td>{r.project_or_work}</td>
                  <td style={{ minWidth: 120 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: 3 }}>{r.progress_pct}%</div>
                    <div className="progress-track"><div className="progress-fill" style={{ width: `${r.progress_pct}%` }} /></div>
                  </td>
                  <td>{r.days_worked ? `${r.days_worked} days (₹${r.daily_wage}/day)` : 'N/A'}</td>
                  <td><StatusBadge status={r.payment_status} /></td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Add Housing / MGNREGA Record" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select className="form-control" value={form.record_type} onChange={(e) => setForm({ ...form, record_type: e.target.value })}>
                {['PMAY Housing', 'MGNREGA Job Card', 'Work Allocation', 'Village Development Work', 'Labour Welfare'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Beneficiary / Group Name</label>
              <input className="form-control" required value={form.beneficiary_name} onChange={(e) => setForm({ ...form, beneficiary_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Project / Work Title</label>
              <input className="form-control" required value={form.project_or_work} onChange={(e) => setForm({ ...form, project_or_work: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Progress (%)</label>
              <input type="number" min={0} max={100} className="form-control" value={form.progress_pct} onChange={(e) => setForm({ ...form, progress_pct: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save Record</button>
        </form>
      </Modal>
    </div>
  );
}
