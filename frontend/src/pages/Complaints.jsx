import React, { useEffect, useState } from 'react';
import { MessageSquareWarning, PlusCircle, Upload, ArrowUpCircle, CheckCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

const CATEGORIES = [
  'Road Damage', 'Drinking Water', 'Electricity', 'Drainage', 'Garbage & Sanitation',
  'Ration Distribution', 'Pension', 'Agriculture', 'Government Scheme', 'Health Service',
  'Land & Revenue', 'Street Light', 'Public Safety', 'Environment', 'Women Safety', 'Other'
];

export default function Complaints() {
  const { user, isStaff } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [msg, setMsg] = useState('');
  const [file, setFile] = useState(null);

  const [form, setForm] = useState({
    category: 'Drinking Water',
    title: '',
    description: '',
    citizen_name: user?.full_name || '',
    citizen_phone: user?.phone || '',
    village_id: user?.village_id || 1,
    location_text: '',
    latitude: '15.1078',
    longitude: '78.4045',
    priority: 'Medium'
  });

  const load = async () => {
    const res = await api.get('/complaints', { params: { search: search || undefined, status: statusFilter || undefined } });
    setComplaints(res.data.data || []);
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const handleRegister = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('attachment', file);

    const res = await api.post('/complaints', fd);
    setMsg(`Complaint registered! Tracking ID: ${res.data.data.complaint_id} (Auto-routed to ${res.data.data.department})`);
    setModalOpen(false);
    setFile(null);
    load();
  };

  const handleUpdate = async (id, patch) => {
    await api.put(`/complaints/${id}`, patch);
    setMsg('Complaint status updated successfully.');
    setSelected(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><MessageSquareWarning size={24} color="#dc2626" /> Public Complaints & Grievance Cell</h1>
          <p className="page-subtitle">Online grievance registration with GPS, photo upload, department routing, escalation & citizen feedback</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
          <PlusCircle size={15} /> Register New Complaint
        </button>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="card">
        <div className="filter-bar">
          <input className="form-control" style={{ maxWidth: 300 }} placeholder="Search ID, title, citizen, location..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="form-control" style={{ maxWidth: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {['Registered', 'Assigned', 'In Progress', 'Escalated', 'Resolved', 'Closed'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Desktop & Tablet Table View */}
        <div className="table-wrap desktop-table-only">
          <table>
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Category & Title</th>
                <th>Citizen & Location</th>
                <th>Department & Officer</th>
                <th>Priority</th>
                <th>Status / Escalation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.complaint_id}</strong></td>
                  <td>
                    <span className="badge badge-neutral">{c.category}</span>
                    <div style={{ fontWeight: 700, marginTop: 3 }}>{c.title}</div>
                    <small style={{ color: 'var(--text-muted)' }}>{c.description}</small>
                  </td>
                  <td>
                    {c.citizen_name} ({c.citizen_phone})<br />
                    <small>{c.location_text}</small>
                  </td>
                  <td>
                    <strong>{c.department}</strong><br />
                    <small>{c.assigned_officer}</small>
                  </td>
                  <td><StatusBadge status={c.priority} /></td>
                  <td>
                    <StatusBadge status={c.status} />
                    {c.escalation_level > 0 && <div style={{ fontSize: '0.72rem', color: '#dc2626', fontWeight: 700 }}>Level {c.escalation_level} Escalated</div>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelected(c)}>
                        {isStaff ? 'Manage' : 'Details / Feedback'}
                      </button>
                      {c.status !== 'Resolved' && c.status !== 'Closed' && (
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          title="Escalate to Mandal/District"
                          onClick={() => handleUpdate(c.id, { status: 'Escalated', escalation_level: (c.escalation_level || 0) + 1 })}
                        >
                          <ArrowUpCircle size={13} /> Escalate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Full-Width Scrollable Card View (Zero Horizontal Clipping!) */}
        <div className="mobile-cards-only">
          {complaints.map((c) => (
            <div className="mobile-complaint-card" key={c.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.84rem', color: 'var(--navy)' }}>{c.complaint_id}</strong>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <StatusBadge status={c.priority} />
                  <StatusBadge status={c.status} />
                </div>
              </div>

              <div>
                <span className="badge badge-neutral" style={{ marginBottom: 4 }}>{c.category}</span>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy)', marginTop: 3 }}>{c.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>{c.description}</div>
              </div>

              <div style={{ fontSize: '0.78rem', background: '#f1f5f9', padding: '8px 10px', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div><strong>Citizen:</strong> {c.citizen_name} ({c.citizen_phone})</div>
                <div><strong>Location:</strong> {c.location_text}</div>
                <div><strong>Department:</strong> {c.department} • {c.assigned_officer}</div>
                {c.escalation_level > 0 && (
                  <div style={{ color: '#dc2626', fontWeight: 700 }}>Level {c.escalation_level} Escalated</div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setSelected(c)}>
                  {isStaff ? 'Manage' : 'Details / Feedback'}
                </button>
                {c.status !== 'Resolved' && c.status !== 'Closed' && (
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => handleUpdate(c.id, { status: 'Escalated', escalation_level: (c.escalation_level || 0) + 1 })}
                  >
                    <ArrowUpCircle size={13} /> Escalate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Register Complaint Modal */}
      <Modal open={modalOpen} title="Register Public Grievance / Complaint" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleRegister}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Complaint Category</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {['Low', 'Medium', 'High', 'Critical'].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Complaint Title</label>
            <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Brief issue summary" />
          </div>
          <div className="form-group">
            <label className="form-label">Detailed Description</label>
            <textarea className="form-control" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Citizen Name</label>
              <input className="form-control" required value={form.citizen_name} onChange={(e) => setForm({ ...form, citizen_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input className="form-control" required value={form.citizen_phone} onChange={(e) => setForm({ ...form, citizen_phone: e.target.value })} />
            </div>
          </div>
          <VillageSelect value={form.village_id} onChange={(v) => setForm({ ...form, village_id: v })} />
          <div className="form-group">
            <label className="form-label">Street / Landmark Location</label>
            <input className="form-control" required value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} placeholder="Ward, street, landmark" />
          </div>
          <div className="form-group">
            <label className="form-label"><Upload size={13} /> Photo / Supporting Document (Optional, JPG/PNG/PDF)</label>
            <input type="file" className="form-control" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <button type="submit" className="btn btn-primary">Submit Grievance</button>
        </form>
      </Modal>

      {/* Manage / Feedback Modal */}
      <Modal open={Boolean(selected)} title={`Grievance ${selected?.complaint_id || ''}`} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <p style={{ fontWeight: 700, marginBottom: 4 }}>{selected.title}</p>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>{selected.description}</p>
            <div style={{ fontSize: '0.82rem', background: 'var(--bg)', padding: 10, borderRadius: 8, marginBottom: 14 }}>
              <div><strong>Department:</strong> {selected.department} | <strong>Officer:</strong> {selected.assigned_officer}</div>
              <div><strong>GPS:</strong> {selected.latitude}, {selected.longitude}</div>
              <div><strong>Resolution Notes:</strong> {selected.resolution_notes || 'Pending field verification'}</div>
              {selected.attachment_path && (
                <div><strong>Attachment:</strong> <a href={selected.attachment_path} target="_blank" rel="noreferrer">View Uploaded File</a></div>
              )}
            </div>

            {isStaff ? (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleUpdate(selected.id, { status: 'In Progress', assigned_officer: user.full_name })}>
                  Mark In Progress
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleUpdate(selected.id, { status: 'Resolved', assigned_officer: user.full_name, resolution_notes: 'Field issue verified and resolved by Grama Sachivalayam team.' })}>
                  <CheckCircle size={14} /> Mark Resolved
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleUpdate(selected.id, { status: 'Closed' })}>
                  Close Ticket
                </button>
              </div>
            ) : (
              <div>
                <div className="form-group">
                  <label className="form-label">Citizen Feedback</label>
                  <input
                    className="form-control"
                    defaultValue={selected.citizen_feedback || ''}
                    id="feedbackInput"
                    placeholder="Share your satisfaction feedback on resolution"
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleUpdate(selected.id, { citizen_feedback: document.getElementById('feedbackInput').value, feedback_rating: 5 })}
                >
                  Submit 5-Star Feedback
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
