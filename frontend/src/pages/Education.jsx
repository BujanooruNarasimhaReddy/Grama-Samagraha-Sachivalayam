import React, { useEffect, useState } from 'react';
import { GraduationCap, PlusCircle, ExternalLink } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function Education() {
  const { isStaff } = useAuth();
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    record_type: 'Government School', institution_name: '', title_or_student: '', details: '', attendance_pct: 93, status: 'Active'
  });

  const load = async () => {
    const res = await api.get('/education');
    setRows(res.data.data || []);
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/education', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><GraduationCap size={24} color="#1d4ed8" /> Education & Student Welfare</h1>
          <p className="page-subtitle">Government schools, mid-day meal monitoring, student scholarships, teacher info, adult & digital literacy</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="https://jnanabhumi.ap.gov.in/" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> Jnanabhumi Scholarships
          </a>
          {isStaff && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
              <PlusCircle size={14} /> Add Education Record
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Institution / Programme</th>
                <th>Students / Cohort</th>
                <th>Details</th>
                <th>Attendance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><span className="badge badge-info">{r.record_type}</span></td>
                  <td><strong>{r.institution_name}</strong></td>
                  <td>{r.title_or_student}</td>
                  <td style={{ maxWidth: 320, fontSize: '0.8rem' }}>{r.details}</td>
                  <td><strong>{r.attendance_pct}%</strong></td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Add Education / Student Welfare Record" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select className="form-control" value={form.record_type} onChange={(e) => setForm({ ...form, record_type: e.target.value })}>
                {['Government School', 'Student Scholarship', 'Mid-Day Meal', 'School Infrastructure', 'Teacher Directory', 'Adult Education', 'Digital Literacy'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">School / Programme Name</label>
              <input className="form-control" required value={form.institution_name} onChange={(e) => setForm({ ...form, institution_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Cohort / Title</label>
              <input className="form-control" required value={form.title_or_student} onChange={(e) => setForm({ ...form, title_or_student: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Attendance (%)</label>
              <input type="number" step="0.1" className="form-control" value={form.attendance_pct} onChange={(e) => setForm({ ...form, attendance_pct: e.target.value })} />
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
