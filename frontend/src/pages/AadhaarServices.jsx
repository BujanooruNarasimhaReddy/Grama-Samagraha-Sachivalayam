import React, { useEffect, useState } from 'react';
import { Fingerprint, ShieldAlert, ExternalLink, MapPin, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

const AADHAAR_SERVICES = [
  'Aadhaar Enrolment Assistance',
  'Name Correction Assistance',
  'Date of Birth Correction Assistance',
  'Address Update Assistance',
  'Mobile Number Update Assistance',
  'Email Update Assistance',
  'Biometric Update Appointment Assistance',
  'Aadhaar Appointment Booking Assistance'
];

export default function AadhaarServices() {
  const { user } = useAuth();
  const [centres, setCentres] = useState([]);
  const [applications, setApplications] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    service_type: AADHAAR_SERVICES[0],
    applicant_name: user?.full_name || '',
    applicant_phone: user?.phone || '',
    village_id: user?.village_id || 1,
    masked_last4: '',
    preferred_centre: 'UIDAI-AP-4410',
    appointment_date: '2026-11-25',
    remarks: ''
  });

  const loadData = async () => {
    const [cRes, aRes] = await Promise.all([
      api.get('/aadhaar/centres'),
      api.get('/applications', { params: { module: 'Aadhaar' } })
    ]);
    setCentres(cRes.data.data || []);
    setApplications(aRes.data.data || []);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    const res = await api.post('/applications', {
      module: 'Aadhaar',
      service_type: form.service_type,
      applicant_name: form.applicant_name,
      applicant_phone: form.applicant_phone,
      village_id: form.village_id,
      official_portal_url: 'https://myaadhaar.uidai.gov.in/',
      details: {
        masked_last4: form.masked_last4.replace(/\D/g, '').slice(-4),
        preferred_centre: form.preferred_centre,
        appointment_date: form.appointment_date,
        notes: form.remarks
      }
    });
    setMsg(`Assisted request registered! Tracking ID: ${res.data.data.application_no}. Please visit the authorized UIDAI Seva Kendra for official verification.`);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Fingerprint size={24} color="#0284c7" /> Aadhaar Assistance & Tracking</h1>
          <p className="page-subtitle">Assisted enrolment appointments, update request tracking & authorized UIDAI Seva Kendra directory</p>
        </div>
        <a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
          <ExternalLink size={14} /> Official UIDAI myAadhaar Portal
        </a>
      </div>

      {/* Mandatory Privacy & Compliance Banner */}
      <div className="notice-banner notice-warning">
        <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>UIDAI Security & Data Minimization Policy:</strong> Official Aadhaar biometric collection, authentication, and updates are performed <strong>ONLY</strong> through authorized UIDAI channels and approved Aadhaar Seva Kendras. This portal provides assistance and appointment tracking only — <strong>DO NOT enter full 12-digit Aadhaar numbers</strong> (last 4 reference digits only; biometrics are never collected or stored).
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title"><PlusCircle size={17} /> Request Aadhaar Service Assistance</div>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Service Assistance Type</label>
              <select className="form-control" value={form.service_type} onChange={(e) => setForm({ ...form, service_type: e.target.value })}>
                {AADHAAR_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Applicant Full Name</label>
                <input className="form-control" required value={form.applicant_name} onChange={(e) => setForm({ ...form, applicant_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-control" required value={form.applicant_phone} onChange={(e) => setForm({ ...form, applicant_phone: e.target.value })} />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Last 4 Digits Only (Optional Ref)</label>
                <input className="form-control" maxLength={4} value={form.masked_last4} onChange={(e) => setForm({ ...form, masked_last4: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="e.g. 4821 (Never enter 12 digits)" />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Appointment Date</label>
                <input type="date" className="form-control" value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} />
              </div>
            </div>
            <VillageSelect value={form.village_id} onChange={(v) => setForm({ ...form, village_id: v })} />
            <div className="form-group">
              <label className="form-label">Authorized Aadhaar Seva Kendra</label>
              <select className="form-control" value={form.preferred_centre} onChange={(e) => setForm({ ...form, preferred_centre: e.target.value })}>
                {centres.map((c) => <option key={c.id} value={c.centre_code}>{c.centre_name} ({c.centre_code})</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Submit Assistance Request</button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><MapPin size={17} /> Authorized UIDAI Aadhaar Seva Centres</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {centres.map((c) => (
              <div key={c.id} style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{c.centre_name}</strong>
                  <StatusBadge status={c.status} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Code: <strong>{c.centre_code}</strong> • Operator: {c.operator_name}
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: 4 }}>{c.address}</div>
                <div style={{ fontSize: '0.78rem', color: '#0284c7', marginTop: 4 }}>
                  Hours: {c.working_hours} | Phone: {c.contact_phone}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Services: {c.services_offered}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Aadhaar Assistance Application Tracking ({applications.length})</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Application No</th>
                <th>Service Type</th>
                <th>Applicant</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Assigned Desk</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.application_no}</strong></td>
                  <td>{a.service_type}</td>
                  <td>{a.applicant_name}</td>
                  <td>{a.applicant_phone}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>{a.assigned_officer}</td>
                  <td style={{ maxWidth: 260, fontSize: '0.78rem' }}>{a.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
